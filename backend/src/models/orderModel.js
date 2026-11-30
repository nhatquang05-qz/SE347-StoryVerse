const { getConnection, withTransaction } = require('../db/connection');
const inventoryModel = require('./inventoryModel');
const { calculateOrderTotal } = require('../utils/orderPricing');

/**
 * Tạo đơn hàng kèm khóa dòng tồn kho (SELECT ... FOR UPDATE) và trừ kho atomic
 * để chống race condition dẫn đến overselling.
 */
const createOrderWithStockLock = async ({
	userId,
	fullName,
	phone,
	address,
	totalAmount,
	paymentMethod,
	items,
	voucherCode,
}) => {
	return withTransaction(async (conn) => {
		if (!Number.isSafeInteger(Number(userId)) || Number(userId) <= 0 || !Array.isArray(items) || !items.length || !['COD', 'VNPAY'].includes(paymentMethod)) {
			throw { status: 400, error: 'Dữ liệu đơn hàng không hợp lệ.' };
		}
		// Gộp các item trùng comicId (nếu có) và sắp xếp theo comicId ASC để tránh deadlock
		const mergedMap = new Map();
		for (const item of items) {
			const comicId = Number(item.id);
			const qty = Number(item.quantity);
			if (!Number.isInteger(comicId) || comicId <= 0) {
				throw { status: 400, error: 'Sản phẩm trong giỏ hàng không hợp lệ.' };
			}
			if (!Number.isSafeInteger(qty) || qty < 1) {
				throw { status: 400, error: 'Số lượng mua không hợp lệ.' };
			}
			const existing = mergedMap.get(comicId);
			if (existing) {
				existing.quantity += qty;
				if (!Number.isSafeInteger(existing.quantity)) throw { status: 400, error: 'Số lượng mua không hợp lệ.' };
			} else {
				mergedMap.set(comicId, { ...item, id: comicId, quantity: qty });
			}
		}

		const sortedItems = Array.from(mergedMap.values()).sort((a, b) => a.id - b.id);
		const lockedDetails = [];
		let hasPhysicalItem = false;

		for (const item of sortedItems) {
			const [comicRows] = await conn.execute(
				`SELECT id, title, coverImageUrl, price, isDigital, stockQuantity, costPrice
				FROM comics
				WHERE id = ?
				FOR UPDATE`,
				[item.id],
			);

			if (comicRows.length === 0) {
				throw {
					status: 409,
					error: 'Truyện không còn tồn tại. Vui lòng tải lại giỏ hàng.',
				};
			}

			const comic = comicRows[0];
			const isPhysical = Number(comic.isDigital) === 0;
			if (!isPhysical) throw { status: 400, error: 'Truyện Online không thể thêm vào đơn hàng giấy.' };
			let activeFlashSaleItem = null;

			if (isPhysical) {
				hasPhysicalItem = true;

				// Khóa dòng flash_sale_items (nếu có Flash Sale đang chạy) để kiểm tra giá & hạn mức atomic
				const [saleRows] = await conn.execute(
					`SELECT fsi.id, fsi.flashSaleId, fsi.salePrice, fsi.quantityLimit, fsi.soldQuantity
					FROM flash_sale_items fsi
					JOIN flash_sales fs ON fsi.flashSaleId = fs.id
					WHERE fsi.comicId = ?
						AND fs.status != 'ENDED'
						AND fs.startTime <= NOW()
						AND fs.endTime >= NOW()
					LIMIT 1
					FOR UPDATE`,
					[item.id],
				);

				const sale = saleRows[0] || null;
				const saleRemaining = sale
					? Math.max(0, Number(sale.quantityLimit) - Number(sale.soldQuantity))
					: 0;
				const expectedPrice =
					saleRemaining > 0 ? Number(sale.salePrice) : Number(comic.price);

				if (
					Number(item.price) !== expectedPrice ||
					(saleRemaining > 0 && item.quantity > saleRemaining)
				) {
					throw {
						status: 409,
						error:
							'Giá hoặc hạn mức Flashsale đã thay đổi. Vui lòng tải lại giỏ hàng trước khi đặt mua.',
					};
				}

				if (sale && saleRemaining > 0) {
					activeFlashSaleItem = sale;
				}

				const currentStock = Number(comic.stockQuantity || 0);
				if (currentStock < item.quantity) {
					throw {
						status: 409,
						error:
							currentStock <= 0
								? `Truyện "${comic.title}" đã hết hàng trong kho.`
								: `Truyện "${comic.title}" chỉ còn ${currentStock} cuốn trong kho (bạn đặt ${item.quantity} cuốn).`,
					};
				}
			}

			lockedDetails.push({
				item,
				comic,
				isPhysical,
				activeFlashSaleItem,
			});
		}

		let voucher = null;
		if (voucherCode) {
			const [rows] = await conn.execute('SELECT * FROM vouchers WHERE code = ? FOR UPDATE', [voucherCode]);
			voucher = rows[0];
			if (!voucher) throw { status: 404, error: 'Mã giảm giá không tồn tại.' };
			const [usage] = await conn.execute('SELECT id FROM user_voucher_usage WHERE userId = ? AND voucherId = ?', [userId, voucher.id]);
			if (usage.length) throw { status: 400, error: 'Bạn đã sử dụng mã giảm giá này rồi.' };
		}
		const subtotal = lockedDetails.reduce((sum, { item, comic, activeFlashSaleItem }) => sum + item.quantity * Number(activeFlashSaleItem ? activeFlashSaleItem.salePrice : comic.price), 0);
		const verifiedTotal = calculateOrderTotal(subtotal, voucher);
		if (!Number.isFinite(Number(totalAmount)) || Math.round(Number(totalAmount) * 100) !== Math.round(verifiedTotal * 100)) {
			throw { status: 409, error: 'Tổng tiền đã thay đổi. Vui lòng kiểm tra lại giỏ hàng.' };
		}

		// Tạo đơn hàng (đánh dấu stockReserved = 1 nếu có truyện giấy; VNPAY có hạn 15 phút)
		const stockReserved = hasPhysicalItem ? 1 : 0;
		const isVnpay = paymentMethod === 'VNPAY';
		const [orderResult] = await conn.execute(
			`INSERT INTO orders
				(userId, fullName, phone, address, totalAmount, paymentMethod, status, stockReserved, expiresAt, createdAt)
			VALUES (?, ?, ?, ?, ?, ?, 'PENDING', ?, ${isVnpay ? 'DATE_ADD(NOW(), INTERVAL 15 MINUTE)' : 'NULL'}, NOW())`,
			[userId, fullName, phone, address, verifiedTotal, paymentMethod, stockReserved],
		);
		const orderId = orderResult.insertId;

		// Trừ tồn kho atomic, lưu order_items (kèm snapshot costPrice) và ghi sổ kho
		for (const detail of lockedDetails) {
			const { item, comic, isPhysical, activeFlashSaleItem } = detail;
			const unitCost = Number(comic.costPrice || 0);

			if (isPhysical) {
				const stockBefore = Number(comic.stockQuantity || 0);
				const [deductResult] = await conn.execute(
					`UPDATE comics
					SET stockQuantity = stockQuantity - ?, updatedAt = NOW()
					WHERE id = ? AND stockQuantity >= ?`,
					[item.quantity, comic.id, item.quantity],
				);

				if (deductResult.affectedRows !== 1) {
					throw {
						status: 409,
						error: `Truyện "${comic.title}" vừa hết hàng. Vui lòng kiểm tra lại giỏ hàng.`,
					};
				}

				const stockAfter = stockBefore - item.quantity;

				await inventoryModel.insertInventoryTransactionTx(conn, {
					comicId: comic.id,
					type: 'SALE',
					quantityChange: -item.quantity,
					stockBefore,
					stockAfter,
					unitCost,
					totalCost: Number((item.quantity * unitCost).toFixed(2)),
					referenceType: 'ORDER',
					referenceId: orderId,
					note:
						paymentMethod === 'VNPAY'
							? `Giữ kho cho đơn VNPAY #${orderId}`
							: `Xuất kho cho đơn COD #${orderId}`,
					createdBy: userId,
				});

				if (activeFlashSaleItem) {
					const [fsRes] = await conn.execute(
						`UPDATE flash_sale_items
						SET soldQuantity = soldQuantity + ?
						WHERE id = ? AND (soldQuantity + ?) <= quantityLimit`,
						[item.quantity, activeFlashSaleItem.id, item.quantity],
					);
					if (fsRes.affectedRows !== 1) {
						throw {
							status: 409,
							error: `Hạn mức Flash Sale cho "${comic.title}" vừa hết. Vui lòng tải lại giỏ hàng.`,
						};
					}

					const [remainingRows] = await conn.execute(
						`SELECT COUNT(*) AS remaining
						FROM flash_sale_items
						WHERE flashSaleId = ? AND soldQuantity < quantityLimit`,
						[activeFlashSaleItem.flashSaleId],
					);
					if (Number(remainingRows[0]?.remaining || 0) === 0) {
						await conn.execute(
							`UPDATE flash_sales SET status = 'ENDED' WHERE id = ?`,
							[activeFlashSaleItem.flashSaleId],
						);
					}
				}
			}

			await conn.execute(
				`INSERT INTO order_items (orderId, comicId, quantity, price, costPrice, title, coverImageUrl)
				VALUES (?, ?, ?, ?, ?, ?, ?)`,
				[
					orderId,
					comic.id,
					item.quantity,
					item.price,
					unitCost,
					item.title || comic.title,
					item.coverImageUrl || comic.coverImageUrl,
				],
			);
		}

		if (voucher) {
			await conn.execute('UPDATE vouchers SET usedCount = usedCount + 1 WHERE id = ?', [voucher.id]);
			await conn.execute('INSERT INTO user_voucher_usage (userId, voucherId) VALUES (?, ?)', [userId, voucher.id]);
		}
		return orderId;
	});
};

const createOrderRaw = async (
	userId,
	fullName,
	phone,
	address,
	totalAmount,
	paymentMethod,
	items,
) => {
	return createOrderWithStockLock({
		userId,
		fullName,
		phone,
		address,
		totalAmount,
		paymentMethod,
		items,
	});
};

const getOrdersByUserIdRaw = async (userId) => {
	const connection = getConnection();
	const [rows] = await connection.execute(
		'SELECT * FROM orders WHERE userId = ? ORDER BY createdAt DESC',
		[userId],
	);
	for (const order of rows) {
		const [items] = await connection.execute('SELECT * FROM order_items WHERE orderId = ?', [
			order.id,
		]);
		order.items = items;
	}
	return rows;
};

const getOrderItemsRaw = async (orderId) => {
	const connection = getConnection();
	const [rows] = await connection.execute(
		`SELECT oi.*, c.title, c.coverImageUrl, c.stockQuantity
		 FROM order_items oi
		 JOIN comics c ON oi.comicId = c.id
		 WHERE oi.orderId = ?`,
		[orderId],
	);
	return rows;
};

const getAllOrdersRaw = async (limit, offset, statusFilter = null) => {
	const connection = getConnection();
	const limitInt = Number(limit) || 20;
	const offsetInt = Number(offset) || 0;

	const params = [];
	let whereClause = '';
	if (statusFilter && statusFilter !== 'ALL') {
		whereClause = 'WHERE o.status = ?';
		params.push(statusFilter);
	}

	const [rows] = await connection.query(
		`SELECT o.id, o.userId, o.fullName AS shippingName, o.phone AS shippingPhone, o.address,
				o.totalAmount, o.status, o.stockReserved, o.paymentFailureReason, o.expiresAt,
				o.paymentMethod, o.createdAt,
				COALESCE(o.fullName, u.fullName) AS fullName,
				u.email,
				COALESCE(o.phone, u.phone) AS phone,
				(
					SELECT t.transactionCode
					FROM payment_transactions t
					WHERE t.orderId COLLATE utf8mb4_unicode_ci = CAST(o.id AS CHAR) COLLATE utf8mb4_unicode_ci
						AND t.type = 'PURCHASE'
					ORDER BY t.id DESC
					LIMIT 1
				) AS transactionCode
		 FROM orders o
		 JOIN users u ON o.userId = u.id
		 ${whereClause}
		 ORDER BY o.createdAt DESC
		 LIMIT ? OFFSET ?`,
		[...params, limitInt, offsetInt],
	);
	return rows;
};

const getOrderCountRaw = async (statusFilter = null) => {
	const connection = getConnection();
	if (statusFilter && statusFilter !== 'ALL') {
		const [rows] = await connection.execute(
			'SELECT COUNT(*) as total FROM orders WHERE status = ?',
			[statusFilter],
		);
		return rows[0].total;
	}
	const [rows] = await connection.execute('SELECT COUNT(*) as total FROM orders');
	return rows[0].total;
};

const updateOrderStatusRaw = async (orderId, status) => {
	const connection = getConnection();
	await connection.execute('UPDATE orders SET status = ? WHERE id = ?', [status, orderId]);
};

module.exports = {
	createOrderWithStockLock,
	createOrderRaw,
	getOrdersByUserIdRaw,
	getOrderItemsRaw,
	getAllOrdersRaw,
	getOrderCountRaw,
	updateOrderStatusRaw,
};
