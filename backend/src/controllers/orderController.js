const orderModel = require('../models/orderModel');
const cartModel = require('../models/cartModel');
const comicModel = require('../models/comicModel');
const voucherModel = require('../models/voucherModel');
const paymentModel = require('../models/paymentModel');
const Notification = require('../models/notificationModel');
const inventoryService = require('../services/inventoryService');
const { getConnection, withTransaction } = require('../db/connection');
const { generateTransactionCode } = require('../utils/transactionGenerator');
const christmasService = require('../services/christmasService');

const createOrder = async (req, res) => {
	try {
		const userId = req.userId;
		const { fullName, phone, address, totalAmount, paymentMethod, items, voucherCode } =
			req.body;

		if (!items || !Array.isArray(items) || items.length === 0) {
			return res.status(400).json({ message: 'Giỏ hàng trống' });
		}

		// Giải phóng tồn kho các đơn VNPAY đã quá hạn trước khi kiểm tra tồn kho
		try {
			await inventoryService.releaseExpiredPendingOrders();
		} catch (expErr) {
			console.error('Release expired orders warning:', expErr.message);
		}

		if (voucherCode) {
			const voucher = await voucherModel.getVoucherByCode(voucherCode);
			if (voucher) {
				const hasUsed = await voucherModel.checkUserUsage(userId, voucher.id);
				if (hasUsed) {
					return res.status(400).json({ message: 'Bạn đã sử dụng mã giảm giá này rồi.' });
				}

				if (voucher.usageLimit !== null && voucher.usedCount >= voucher.usageLimit) {
					return res.status(400).json({ message: 'Mã giảm giá đã hết lượt sử dụng.' });
				}
				const now = new Date();
				if (voucher.endDate && new Date(voucher.endDate) < now) {
					return res.status(400).json({ message: 'Mã giảm giá đã hết hạn.' });
				}
			} else {
				return res.status(404).json({ message: 'Mã giảm giá không tồn tại.' });
			}
		}

		// Tạo đơn + khóa dòng + trừ kho atomic (chống overselling khi race condition)
		const orderId = await orderModel.createOrderWithStockLock({
			userId,
			fullName,
			phone,
			address,
			totalAmount,
			paymentMethod,
			items,
		});

		if (voucherCode) {
			try {
				await voucherModel.incrementVoucherUsage(voucherCode, userId);
			} catch (vErr) {
				console.error('Lỗi voucher:', vErr);
			}
		}

		if (paymentMethod === 'COD') {
			await cartModel.clearCartRaw(userId);

			const transCode = generateTransactionCode('SV', orderId);

			try {
				await paymentModel.createTransactionRaw(
					userId,
					orderId,
					totalAmount,
					'PENDING',
					'PURCHASE',
					`Đặt hàng ${transCode} (Thanh toán khi nhận hàng)`,
					transCode,
				);
			} catch (transErr) {
				console.error('Lỗi tạo transaction COD:', transErr);
			}

			try {
				await Notification.create({
					userId: userId,
					type: 'ORDER',
					title: 'Đặt hàng thành công',
					message: `Đơn hàng <b>${transCode}</b> đã được ghi nhận. Vui lòng thanh toán ${Number(totalAmount).toLocaleString('vi-VN')}đ khi nhận hàng.`,
					referenceId: orderId,
					referenceType: 'ORDER',
				});
			} catch (notifErr) {
				console.error('Lỗi tạo thông báo COD:', notifErr);
			}

			try {
				for (const item of items) {
					await comicModel.incrementSoldCount(item.id, item.quantity);
				}
			} catch (err) {
				console.error('Error incrementing sold count for COD:', err);
			}
		}

		try {
			await christmasService.updateMissionProgress(userId, 'BUY_COMIC');
		} catch (e) {
			console.error('Lỗi cập nhật nhiệm vụ Mua Minigame:', e.message);
		}

		res.json({ message: 'Tạo đơn hàng thành công', orderId });
	} catch (error) {
		const status = error.status || 500;
		const message = error.error || error.message || 'Lỗi tạo đơn hàng';
		if (status >= 500) {
			console.error('Create Order Error:', error);
		}
		res.status(status).json({ message });
	}
};

/**
 * Cho phép khách hủy đơn VNPAY đang PENDING (ví dụ khi tạo URL thanh toán lỗi hoặc khách bấm hủy)
 * để hoàn kho ngay lập tức.
 */
const cancelPendingPayment = async (req, res) => {
	try {
		const userId = req.userId;
		const orderId = Number(req.params.id);
		const reason = req.body?.reason || 'Không thể khởi tạo cổng thanh toán VNPAY';

		if (!Number.isInteger(orderId) || orderId <= 0) {
			return res.status(400).json({ message: 'Mã đơn hàng không hợp lệ' });
		}

		const result = await withTransaction(async (conn) => {
			const [rows] = await conn.execute(
				'SELECT id, userId, status, paymentMethod FROM orders WHERE id = ? FOR UPDATE',
				[orderId],
			);
			if (rows.length === 0) {
				throw { status: 404, error: 'Không tìm thấy đơn hàng' };
			}
			const order = rows[0];
			if (Number(order.userId) !== Number(userId)) {
				throw { status: 403, error: 'Bạn không có quyền thao tác đơn hàng này' };
			}
			if (order.status !== 'PENDING' || order.paymentMethod !== 'VNPAY') {
				return { released: false, message: 'Đơn hàng không ở trạng thái chờ thanh toán VNPAY' };
			}

			return inventoryService.releaseOrderStockInTx(
				conn,
				orderId,
				'PAYMENT_FAILED',
				reason,
				userId,
			);
		});

		res.json({
			message: result.released
				? 'Đã hủy giao dịch chờ thanh toán và hoàn lại tồn kho.'
				: result.message || 'Đơn hàng đã được xử lý trước đó.',
			released: Boolean(result.released),
		});
	} catch (error) {
		const status = error.status || 500;
		console.error('Cancel Pending Payment Error:', error);
		res.status(status).json({ message: error.error || 'Lỗi hủy đơn chờ thanh toán' });
	}
};

const getMyOrders = async (req, res) => {
	try {
		const userId = req.userId;
		const connection = getConnection();

		const [orders] = await connection.execute(
			`SELECT o.*,
				(
					SELECT t.transactionCode
					FROM payment_transactions t
					WHERE t.orderId COLLATE utf8mb4_unicode_ci = CAST(o.id AS CHAR) COLLATE utf8mb4_unicode_ci
						AND t.type = 'PURCHASE'
					ORDER BY t.id DESC
					LIMIT 1
				) AS transactionCode
			 FROM orders o
			 WHERE o.userId = ?
			 ORDER BY o.createdAt DESC`,
			[userId],
		);

		const ordersWithItems = await Promise.all(
			orders.map(async (order) => {
				const [items] = await connection.execute(
					`SELECT oi.*, c.title, c.coverImageUrl, c.price
					 FROM order_items oi
					 JOIN comics c ON oi.comicId = c.id
					 WHERE oi.orderId = ?`,
					[order.id],
				);
				return { ...order, items };
			}),
		);

		res.json(ordersWithItems);
	} catch (error) {
		console.error('Get Orders Error:', error);
		res.status(500).json({ message: 'Lỗi lấy lịch sử đơn hàng' });
	}
};

const getAllOrders = async (req, res) => {
	try {
		try {
			await inventoryService.releaseExpiredPendingOrders();
		} catch (expErr) {
			console.error('Auto release expired orders warning:', expErr.message);
		}

		const page = parseInt(req.query.page, 10) || 1;
		const limit = parseInt(req.query.limit, 10) || 10;
		const status = req.query.status || 'ALL';
		const offset = (page - 1) * limit;

		const orders = await orderModel.getAllOrdersRaw(limit, offset, status);
		const total = await orderModel.getOrderCountRaw(status);

		res.json({
			data: orders,
			pagination: {
				page,
				limit,
				total,
				totalPages: Math.max(1, Math.ceil(total / limit)),
			},
		});
	} catch (error) {
		console.error('Get All Orders Error:', error);
		res.status(500).json({ message: 'Lỗi server' });
	}
};

const adminUpdateStatus = async (req, res) => {
	const { id } = req.params;
	const { status } = req.body;

	try {
		const connection = getConnection();

		if (status === 'CANCELLED') {
			await withTransaction(async (conn) => {
				const [rows] = await conn.execute(
					'SELECT status FROM orders WHERE id = ? FOR UPDATE',
					[id],
				);
				if (rows.length === 0) {
					throw { status: 404, error: 'Không tìm thấy đơn hàng' };
				}
				if (rows[0].status === 'COMPLETED') {
					throw { status: 400, error: 'Không thể hủy đơn hàng đã hoàn thành' };
				}

				await inventoryService.releaseOrderStockInTx(
					conn,
					id,
					'CANCELLED',
					'Đơn hàng bị hủy bởi quản trị viên',
					req.userId,
				);

				await conn.execute(
					`UPDATE payment_transactions SET status = 'FAILED' WHERE orderId = ? AND type = 'PURCHASE'`,
					[String(id)],
				);
			});

			return res.json({ message: 'Đã hủy đơn hàng và hoàn lại tồn kho thành công' });
		}

		await orderModel.updateOrderStatusRaw(id, status);

		if (status === 'COMPLETED') {
			let finalTransCode = '';

			const [existing] = await connection.execute(
				'SELECT id, transactionCode FROM payment_transactions WHERE orderId = ? AND type = ?',
				[String(id), 'PURCHASE'],
			);

			if (existing.length > 0) {
				finalTransCode = existing[0].transactionCode;
				await connection.execute(
					`UPDATE payment_transactions SET status = 'SUCCESS' WHERE orderId = ? AND type = 'PURCHASE'`,
					[String(id)],
				);
			} else {
				const [orderRows] = await connection.execute(
					'SELECT userId, totalAmount FROM orders WHERE id = ?',
					[id],
				);
				if (orderRows.length > 0) {
					const { userId, totalAmount } = orderRows[0];
					finalTransCode = generateTransactionCode('SV', id);

					await paymentModel.createTransactionRaw(
						userId,
						id,
						totalAmount,
						'SUCCESS',
						'PURCHASE',
						`Thanh toán đơn hàng ${finalTransCode} (Hoàn tất bởi Admin)`,
						finalTransCode,
					);
				}
			}

			const [rows] = await connection.execute('SELECT userId FROM orders WHERE id = ?', [id]);
			if (rows.length > 0) {
				const displayCode = finalTransCode || `#${id}`;

				await Notification.create({
					userId: rows[0].userId,
					type: 'ORDER',
					title: 'Đơn hàng hoàn tất',
					message: `Đơn hàng <b>${displayCode}</b> đã được giao thành công. Cảm ơn bạn đã mua sắm!`,
					referenceId: id,
					referenceType: 'ORDER',
				});
			}
		} else if (status === 'PAID') {
			await connection.execute(
				`UPDATE payment_transactions SET status = 'SUCCESS' WHERE orderId = ? AND type = 'PURCHASE'`,
				[String(id)],
			);
		}

		res.json({ message: 'Cập nhật trạng thái thành công' });
	} catch (error) {
		const statusCode = error.status || 500;
		console.error('Update Status Error:', error);
		res.status(statusCode).json({ message: error.error || 'Lỗi cập nhật trạng thái' });
	}
};

const getOrderDetails = async (req, res) => {
	try {
		const { id } = req.params;
		const items = await orderModel.getOrderItemsRaw(id);
		res.json(items);
	} catch (error) {
		res.status(500).json({ message: 'Lỗi lấy chi tiết' });
	}
};

const getOrderById = async (req, res) => {
	try {
		const userId = req.userId;
		const { id } = req.params;
		const connection = getConnection();

		const [rows] = await connection.execute(
			`SELECT o.*,
				(
					SELECT t.transactionCode
					FROM payment_transactions t
					WHERE t.orderId COLLATE utf8mb4_unicode_ci = CAST(o.id AS CHAR) COLLATE utf8mb4_unicode_ci
						AND t.type = 'PURCHASE'
					ORDER BY t.id DESC
					LIMIT 1
				) AS transactionCode
			 FROM orders o
			 WHERE o.id = ? AND o.userId = ?
			 LIMIT 1`,
			[id, userId],
		);

		if (rows.length === 0) {
			return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
		}

		const order = rows[0];

		const [items] = await connection.execute(
			`SELECT oi.id, oi.quantity, oi.price, oi.comicId, c.title, c.coverImageUrl,
			 (SELECT COUNT(*) FROM reviews r WHERE r.orderId = oi.orderId AND r.comicId = oi.comicId AND r.userId = ?) as isReviewed
			 FROM order_items oi
			 JOIN comics c ON oi.comicId = c.id
			 WHERE oi.orderId = ?`,
			[userId, id],
		);

		res.json({
			data: {
				...order,
				items: items,
			},
		});
	} catch (error) {
		console.error('Get Order By ID Error:', error);
		res.status(500).json({ message: 'Lỗi server khi lấy chi tiết đơn hàng' });
	}
};

module.exports = {
	createOrder,
	cancelPendingPayment,
	getMyOrders,
	getAllOrders,
	adminUpdateStatus,
	getOrderDetails,
	getOrderById,
};
