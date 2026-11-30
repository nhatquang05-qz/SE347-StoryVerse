const { withTransaction } = require('../db/connection');
const inventoryModel = require('../models/inventoryModel');

const computeStockStatus = (stockQuantity, lowStockThreshold) => {
	const qty = Number(stockQuantity || 0);
	const threshold = Number(lowStockThreshold || 10);
	if (qty <= 0) return 'OUT_OF_STOCK';
	if (qty <= threshold) return 'LOW_STOCK';
	return 'IN_STOCK';
};

/**
 * Hoàn kho idempotent cho một đơn hàng bên trong transaction.
 * Chỉ hoàn kho nếu đơn đang giữ kho (stockReserved = 1).
 */
const releaseOrderStockInTx = async (conn, orderId, newStatus, reason, actorUserId = null) => {
	const [orderRows] = await conn.execute(
		'SELECT id, userId, status, stockReserved, paymentMethod FROM orders WHERE id = ? FOR UPDATE',
		[orderId],
	);

	if (orderRows.length === 0) {
		return { released: false, notFound: true };
	}

	const order = orderRows[0];

	// Nếu đã ở trạng thái hủy / thất bại và không còn giữ kho -> bỏ qua để đảm bảo idempotent
	if (
		Number(order.stockReserved) === 0 &&
		['CANCELLED', 'PAYMENT_FAILED'].includes(order.status)
	) {
		return { released: false, alreadyProcessed: true, order };
	}

	let restoredUnits = 0;

	if (Number(order.stockReserved) === 1) {
		const [items] = await conn.execute(
			`SELECT oi.comicId, oi.quantity, oi.costPrice
			FROM order_items oi
			JOIN comics c ON oi.comicId = c.id
			WHERE oi.orderId = ? AND c.isDigital = 0
			ORDER BY oi.comicId ASC`,
			[orderId],
		);

		for (const item of items) {
			const qty = Number(item.quantity);
			if (qty <= 0) continue;

			const [comicRows] = await conn.execute(
				'SELECT id, stockQuantity, costPrice FROM comics WHERE id = ? FOR UPDATE',
				[item.comicId],
			);
			if (comicRows.length === 0) continue;

			const stockBefore = Number(comicRows[0].stockQuantity || 0);
			const stockAfter = stockBefore + qty;
			const unitCost = Number(item.costPrice || comicRows[0].costPrice || 0);

			await conn.execute(
				'UPDATE comics SET stockQuantity = ?, updatedAt = NOW() WHERE id = ?',
				[stockAfter, item.comicId],
			);

			await inventoryModel.insertInventoryTransactionTx(conn, {
				comicId: item.comicId,
				type: 'RESTORE',
				quantityChange: qty,
				stockBefore,
				stockAfter,
				unitCost,
				totalCost: Number((qty * unitCost).toFixed(2)),
				referenceType: 'ORDER',
				referenceId: Number(orderId),
				note: reason || `Hoàn kho từ đơn hàng #${orderId}`,
				createdBy: actorUserId,
			});

			// Hoàn lại số lượng đã bán trong Flash Sale đang hoạt động (nếu có)
			await conn.execute(
				`UPDATE flash_sale_items fsi
				JOIN flash_sales fs ON fsi.flashSaleId = fs.id
				SET fsi.soldQuantity = GREATEST(0, fsi.soldQuantity - ?)
				WHERE fsi.comicId = ?
					AND fs.startTime <= NOW()
					AND fs.endTime >= NOW()`,
				[qty, item.comicId],
			);

			restoredUnits += qty;
		}
	}

	await conn.execute(
		'UPDATE orders SET status = ?, stockReserved = 0, paymentFailureReason = ? WHERE id = ?',
		[newStatus, reason || null, orderId],
	);

	return { released: true, restoredUnits, order };
};

/**
 * Quét và giải phóng tồn kho cho các đơn VNPAY PENDING đã quá hạn thanh toán.
 */
const releaseExpiredPendingOrders = async () => {
	const expiredOrders = await inventoryModel.findExpiredPendingOrdersRaw();
	let releasedCount = 0;

	for (const order of expiredOrders) {
		try {
			const result = await withTransaction(async (conn) => {
				const res = await releaseOrderStockInTx(
					conn,
					order.id,
					'PAYMENT_FAILED',
					'Hết thời gian chờ thanh toán VNPAY (tự động hoàn kho)',
					null,
				);
				if (res.released) {
					await conn.execute(
						`UPDATE payment_transactions
						SET status = 'FAILED'
						WHERE orderId = ? AND type = 'PURCHASE' AND status = 'PENDING'`,
						[String(order.id)],
					);
				}
				return res;
			});

			if (result.released) {
				releasedCount += 1;
			}
		} catch (err) {
			console.error(`Lỗi giải phóng đơn quá hạn #${order.id}:`, err);
		}
	}

	return { releasedCount };
};

const getInventoryOverviewService = async ({ search = '', stockStatus = 'ALL' } = {}) => {
	try {
		await releaseExpiredPendingOrders();
	} catch (err) {
		console.error('Auto release expired orders warning:', err.message);
	}

	const rawItems = await inventoryModel.getPhysicalComicsInventoryRaw();
	const pendingReservedOrders = await inventoryModel.countPendingReservedOrdersRaw();

	let totalUnits = 0;
	let totalInventoryValue = 0;
	let totalRetailValue = 0;
	let lowStockCount = 0;
	let outOfStockCount = 0;

	const enriched = rawItems.map((item) => {
		const stockQuantity = Number(item.stockQuantity || 0);
		const costPrice = Number(item.costPrice || 0);
		const price = Number(item.price || 0);
		const lowStockThreshold = Number(item.lowStockThreshold || 10);
		const computedStatus = computeStockStatus(stockQuantity, lowStockThreshold);
		const inventoryValue = Number((stockQuantity * costPrice).toFixed(2));
		const unitProfit = Number((price - costPrice).toFixed(2));
		const profitMargin = price > 0 ? Number(((unitProfit / price) * 100).toFixed(1)) : 0;

		totalUnits += stockQuantity;
		totalInventoryValue += inventoryValue;
		totalRetailValue += stockQuantity * price;
		if (computedStatus === 'OUT_OF_STOCK') outOfStockCount += 1;
		else if (computedStatus === 'LOW_STOCK') lowStockCount += 1;

		return {
			...item,
			price,
			stockQuantity,
			costPrice,
			lowStockThreshold,
			soldCount: Number(item.soldCount || 0),
			stockStatus: computedStatus,
			inventoryValue,
			unitProfit,
			profitMargin,
		};
	});

	const searchLower = search.trim().toLowerCase();
	const filtered = enriched.filter((item) => {
		const matchSearch =
			!searchLower ||
			item.title.toLowerCase().includes(searchLower) ||
			(item.author && item.author.toLowerCase().includes(searchLower)) ||
			String(item.id) === searchLower;
		const matchStatus = stockStatus === 'ALL' || item.stockStatus === stockStatus;
		return matchSearch && matchStatus;
	});

	return {
		summary: {
			totalTitles: enriched.length,
			totalUnits,
			totalInventoryValue: Number(totalInventoryValue.toFixed(2)),
			totalRetailValue: Number(totalRetailValue.toFixed(2)),
			lowStockCount,
			outOfStockCount,
			pendingReservedOrders,
		},
		items: filtered,
	};
};

const importStockService = async (adminUserId, payload) => {
	const comicId = Number(payload.comicId);
	const quantity = Number(payload.quantity);
	const unitCost = Number(payload.unitCost);
	const supplier = payload.supplier ? String(payload.supplier).trim() : null;
	const note = payload.note ? String(payload.note).trim() : null;

	if (!Number.isInteger(comicId) || comicId <= 0) {
		throw { status: 400, error: 'Vui lòng chọn truyện hợp lệ.' };
	}
	if (!Number.isInteger(quantity) || quantity <= 0) {
		throw { status: 400, error: 'Số lượng nhập kho phải là số nguyên dương.' };
	}
	if (!Number.isFinite(unitCost) || unitCost < 0) {
		throw { status: 400, error: 'Giá nhập hàng không hợp lệ.' };
	}

	return withTransaction(async (conn) => {
		const [rows] = await conn.execute(
			'SELECT id, title, isDigital, stockQuantity, costPrice FROM comics WHERE id = ? FOR UPDATE',
			[comicId],
		);
		if (rows.length === 0) {
			throw { status: 404, error: 'Không tìm thấy truyện.' };
		}

		const comic = rows[0];
		if (Number(comic.isDigital) !== 0) {
			throw { status: 400, error: 'Chỉ hỗ trợ nhập kho cho truyện giấy.' };
		}

		const stockBefore = Number(comic.stockQuantity || 0);
		const oldCost = Number(comic.costPrice || 0);
		const stockAfter = stockBefore + quantity;

		// Tính giá vốn bình quân gia quyền (Weighted Average Cost)
		const newCostPrice =
			stockAfter > 0
				? Number(((stockBefore * oldCost + quantity * unitCost) / stockAfter).toFixed(2))
				: Number(unitCost.toFixed(2));

		await conn.execute(
			'UPDATE comics SET stockQuantity = ?, costPrice = ?, updatedAt = NOW() WHERE id = ?',
			[stockAfter, newCostPrice, comicId],
		);

		const transactionId = await inventoryModel.insertInventoryTransactionTx(conn, {
			comicId,
			type: 'IMPORT',
			quantityChange: quantity,
			stockBefore,
			stockAfter,
			unitCost,
			totalCost: Number((quantity * unitCost).toFixed(2)),
			supplier,
			referenceType: 'IMPORT_RECEIPT',
			note: note || `Nhập kho ${quantity} cuốn`,
			createdBy: adminUserId,
		});

		return {
			message: `Đã nhập ${quantity} cuốn "${comic.title}" vào kho.`,
			data: {
				transactionId,
				comicId,
				stockBefore,
				stockAfter,
				costPrice: newCostPrice,
			},
		};
	});
};

const adjustStockService = async (adminUserId, payload) => {
	const comicId = Number(payload.comicId);
	const newStockQuantity = Number(payload.newStockQuantity);
	const hasCostPrice =
		payload.costPrice !== undefined && payload.costPrice !== null && payload.costPrice !== '';
	const hasThreshold =
		payload.lowStockThreshold !== undefined &&
		payload.lowStockThreshold !== null &&
		payload.lowStockThreshold !== '';
	const costPriceInput = hasCostPrice ? Number(payload.costPrice) : undefined;
	const thresholdInput = hasThreshold ? Number(payload.lowStockThreshold) : undefined;
	const note = payload.note ? String(payload.note).trim() : '';

	if (!Number.isInteger(comicId) || comicId <= 0) {
		throw { status: 400, error: 'Vui lòng chọn truyện hợp lệ.' };
	}
	if (!Number.isInteger(newStockQuantity) || newStockQuantity < 0) {
		throw { status: 400, error: 'Số lượng tồn kho mới phải là số nguyên không âm.' };
	}
	if (costPriceInput !== undefined && (!Number.isFinite(costPriceInput) || costPriceInput < 0)) {
		throw { status: 400, error: 'Giá nhập không hợp lệ.' };
	}
	if (
		thresholdInput !== undefined &&
		(!Number.isInteger(thresholdInput) || thresholdInput < 0)
	) {
		throw { status: 400, error: 'Ngưỡng cảnh báo sắp hết hàng không hợp lệ.' };
	}

	return withTransaction(async (conn) => {
		const [rows] = await conn.execute(
			'SELECT id, title, isDigital, stockQuantity, costPrice, lowStockThreshold FROM comics WHERE id = ? FOR UPDATE',
			[comicId],
		);
		if (rows.length === 0) {
			throw { status: 404, error: 'Không tìm thấy truyện.' };
		}

		const comic = rows[0];
		if (Number(comic.isDigital) !== 0) {
			throw { status: 400, error: 'Chỉ hỗ trợ điều chỉnh kho cho truyện giấy.' };
		}

		const stockBefore = Number(comic.stockQuantity || 0);
		const diff = newStockQuantity - stockBefore;
		const finalCostPrice =
			costPriceInput !== undefined
				? Number(costPriceInput.toFixed(2))
				: Number(comic.costPrice || 0);
		const finalThreshold =
			thresholdInput !== undefined ? thresholdInput : Number(comic.lowStockThreshold || 10);

		if (diff !== 0 && !note) {
			throw { status: 400, error: 'Vui lòng nhập ghi chú lý do khi điều chỉnh số lượng tồn kho.' };
		}

		await conn.execute(
			'UPDATE comics SET stockQuantity = ?, costPrice = ?, lowStockThreshold = ?, updatedAt = NOW() WHERE id = ?',
			[newStockQuantity, finalCostPrice, finalThreshold, comicId],
		);

		if (diff !== 0 || costPriceInput !== undefined) {
			await inventoryModel.insertInventoryTransactionTx(conn, {
				comicId,
				type: 'ADJUSTMENT',
				quantityChange: diff,
				stockBefore,
				stockAfter: newStockQuantity,
				unitCost: finalCostPrice,
				totalCost: Number((Math.abs(diff) * finalCostPrice).toFixed(2)),
				referenceType: 'MANUAL',
				note: note || 'Cập nhật giá nhập / ngưỡng cảnh báo tồn kho',
				createdBy: adminUserId,
			});
		}

		return {
			message: `Đã cập nhật kho cho "${comic.title}".`,
			data: {
				comicId,
				stockBefore,
				stockAfter: newStockQuantity,
				costPrice: finalCostPrice,
				lowStockThreshold: finalThreshold,
			},
		};
	});
};

const getInventoryTransactionsService = async ({
	page = 1,
	limit = 20,
	comicId = null,
	type = null,
} = {}) => {
	const safePage = Math.max(1, Number(page) || 1);
	const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));
	const offset = (safePage - 1) * safeLimit;
	const validTypes = ['IMPORT', 'SALE', 'RESTORE', 'ADJUSTMENT'];
	const safeType = type && validTypes.includes(type) ? type : null;

	const { rows, total } = await inventoryModel.getInventoryTransactionsRaw({
		limit: safeLimit,
		offset,
		comicId: comicId ? Number(comicId) : null,
		type: safeType,
	});

	return {
		data: rows,
		pagination: {
			page: safePage,
			limit: safeLimit,
			total,
			totalPages: Math.max(1, Math.ceil(total / safeLimit)),
		},
	};
};

module.exports = {
	releaseOrderStockInTx,
	releaseExpiredPendingOrders,
	getInventoryOverviewService,
	importStockService,
	adjustStockService,
	getInventoryTransactionsService,
};
