const moment = require('moment');
const qs = require('qs');
const crypto = require('crypto');
const { VNP_TMN_CODE, VNP_HASH_SECRET, VNP_URL, VNP_RETURN_URL } = require('../config/appConfig');
const paymentService = require('../services/paymentService');
const paymentModel = require('../models/paymentModel');
const inventoryService = require('../services/inventoryService');
const inventoryModel = require('../models/inventoryModel');
const { withTransaction } = require('../db/connection');
const { generateTransactionCode } = require('../utils/transactionGenerator');
const Notification = require('../models/notificationModel');
const packModel = require('../models/packModel');

const normalizePack = (row) => {
	if (!row) return null;
	return {
		id: Number(row.id),
		coins: Number(row.coins),
		price: Number(row.price),
		bonus: Number(row.bonus || 0),
		isActive: Boolean(row.isActive),
	};
};

const VNPAY_ERROR_MESSAGES = {
	'07': 'Giao dịch bị nghi ngờ gian lận.',
	'09': 'Thẻ/Tài khoản chưa đăng ký dịch vụ InternetBanking.',
	'10': 'Xác thực thông tin thẻ/tài khoản sai quá 3 lần.',
	'11': 'Đã hết hạn chờ thanh toán. Vui lòng đặt lại đơn hàng.',
	'12': 'Thẻ/Tài khoản bị khóa.',
	'13': 'Nhập sai mật khẩu xác thực giao dịch (OTP).',
	'24': 'Khách hàng đã hủy giao dịch thanh toán.',
	'51': 'Tài khoản không đủ số dư để thực hiện giao dịch.',
	'65': 'Tài khoản đã vượt quá hạn mức giao dịch trong ngày.',
	'75': 'Ngân hàng thanh toán đang bảo trì.',
	'79': 'Nhập sai mật khẩu thanh toán quá số lần quy định.',
	'99': 'Giao dịch không thành công do lỗi từ cổng thanh toán.',
};

function sortObject(obj) {
	const sorted = {};
	const str = [];
	for (const key in obj) {
		if (Object.prototype.hasOwnProperty.call(obj, key)) {
			str.push(encodeURIComponent(key));
		}
	}
	str.sort();
	for (let key = 0; key < str.length; key++) {
		sorted[str[key]] = encodeURIComponent(obj[str[key]]).replace(/%20/g, '+');
	}
	return sorted;
}

const decodeOrderInfo = (rawInfo) => {
	let orderInfo = rawInfo || '';
	try {
		orderInfo = decodeURIComponent(orderInfo);
	} catch (e) {
		// Giữ nguyên nếu đã decode
	}
	return orderInfo.replace(/\+/g, ' ');
};

const createPaymentUrl = async (req, res) => {
	try {
		const { paymentType, packId, orderReference } = req.body;

		if (!req.userId) {
			return res.status(401).json({ message: 'Không tìm thấy thông tin người dùng' });
		}
		const userId = req.userId;

		let finalAmount = 0;
		let orderInfo = '';
		let orderId = '';

		if (paymentType === 'RECHARGE') {
			const numericPackId = Number(packId);
			if (!Number.isSafeInteger(numericPackId) || numericPackId <= 0) {
				return res.status(400).json({ message: 'Gói nạp không hợp lệ' });
			}
			const pack = normalizePack(await packModel.getPackById(numericPackId));
			if (!pack || !pack.isActive) {
				return res.status(400).json({ message: 'Gói nạp không hợp lệ' });
			}
			if (!Number.isFinite(pack.price) || pack.price <= 0 || !Number.isSafeInteger(Math.round(pack.price * 100))) {
				return res.status(400).json({ message: 'Số tiền không hợp lệ.' });
			}

			finalAmount = pack.price;
			orderInfo = `Nap xu goi ${pack.id} cho user ${userId}`;
			orderId = generateTransactionCode('RC', userId);
		} else if (paymentType === 'PURCHASE') {
			const refId = Number(orderReference);
			if (!Number.isSafeInteger(refId) || refId <= 0) return res.status(400).json({ message: 'Mã đơn hàng không hợp lệ.' });
			const order = await paymentModel.findPurchaseOrder(refId, userId);
			if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng.' });
			if (order.paymentMethod !== 'VNPAY' || order.status !== 'PENDING') return res.status(409).json({ message: 'Đơn hàng không ở trạng thái chờ thanh toán VNPAY.' });
			finalAmount = Number(order.totalAmount);
			if (!Number.isFinite(finalAmount) || finalAmount <= 0 || !Number.isSafeInteger(Math.round(finalAmount * 100))) return res.status(400).json({ message: 'Số tiền không hợp lệ.' });
			orderId = generateTransactionCode('SV', refId);
			orderInfo = `Thanh toan don hang ${refId} user ${userId}`;
		} else {
			return res.status(400).json({ message: 'Loại thanh toán không hợp lệ' });
		}

		const date = new Date();
		const createDate = moment(date).format('YYYYMMDDHHmmss');

		const ipAddr =
			req.headers['x-forwarded-for'] ||
			req.connection.remoteAddress ||
			req.socket.remoteAddress ||
			req.connection.socket.remoteAddress;

		let vnp_Params = {};
		vnp_Params['vnp_Version'] = '2.1.0';
		vnp_Params['vnp_Command'] = 'pay';
		vnp_Params['vnp_TmnCode'] = VNP_TMN_CODE;
		vnp_Params['vnp_Locale'] = 'vn';
		vnp_Params['vnp_CurrCode'] = 'VND';
		vnp_Params['vnp_TxnRef'] = orderId;
		vnp_Params['vnp_OrderInfo'] = orderInfo;
		vnp_Params['vnp_OrderType'] = 'other';
		vnp_Params['vnp_Amount'] = Math.round(finalAmount * 100);
		vnp_Params['vnp_ReturnUrl'] = VNP_RETURN_URL;
		vnp_Params['vnp_IpAddr'] = ipAddr;
		vnp_Params['vnp_CreateDate'] = createDate;

		vnp_Params = sortObject(vnp_Params);

		const signData = qs.stringify(vnp_Params, { encode: false });
		const hmac = crypto.createHmac('sha512', VNP_HASH_SECRET);
		const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');
		vnp_Params['vnp_SecureHash'] = signed;

		const paymentUrl = VNP_URL + '?' + qs.stringify(vnp_Params, { encode: false });

		res.json({ paymentUrl });
	} catch (error) {
		console.error('Lỗi tạo URL thanh toán:', error);
		res.status(500).json({ message: 'Lỗi tạo giao dịch: ' + error.message });
	}
};

const vnpayReturn = async (req, res) => {
	let vnp_Params = { ...req.body };
	const secureHash = vnp_Params['vnp_SecureHash'];

	delete vnp_Params['vnp_SecureHash'];
	delete vnp_Params['vnp_SecureHashType'];

	vnp_Params = sortObject(vnp_Params);

	const signData = qs.stringify(vnp_Params, { encode: false });
	const hmac = crypto.createHmac('sha512', VNP_HASH_SECRET);
	const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');

	if (typeof secureHash !== 'string' || !/^[a-fA-F0-9]{128}$/.test(secureHash) || !crypto.timingSafeEqual(Buffer.from(secureHash, 'hex'), Buffer.from(signed, 'hex'))) {
		return res.json({ status: 'error', message: 'Chữ ký không hợp lệ' });
	}

	const responseCode = vnp_Params['vnp_ResponseCode'];
	const orderInfo = decodeOrderInfo(vnp_Params['vnp_OrderInfo']);
	const vnpTxnRef = vnp_Params['vnp_TxnRef'];
	const rawAmount = req.body.vnp_Amount;
	if (!/^\d+$/.test(String(rawAmount)) || !Number.isSafeInteger(Number(rawAmount)) || Number(rawAmount) <= 0 || !vnpTxnRef) {
		return res.status(400).json({ status: 'error', message: 'Dữ liệu giao dịch không hợp lệ.' });
	}
	const vnpAmount = Number(rawAmount) / 100;

	const rechargeMatch = orderInfo.match(/^Nap xu goi\s*(\d+)\s*cho user\s*(\d+)$/);
	const purchaseMatch = orderInfo.match(
		/^Thanh toan don hang\s*(\d+)\s*user\s*(\d+)$/,
	);

	// ------------------------------------------------------------------------
	// CASE 1: THANH TOÁN THÀNH CÔNG (vnp_ResponseCode === '00')
	// ------------------------------------------------------------------------
	if (responseCode === '00') {
		try {
			if (rechargeMatch) {
				const packId = parseInt(rechargeMatch[1], 10);
				const userId = parseInt(rechargeMatch[2], 10);
				const pack = normalizePack(await packModel.getPackById(packId));

                if (!pack || vnpAmount !== pack.price) {
                    return res.status(400).json({ status: 'error', message: 'Số tiền hoặc gói nạp không hợp lệ.' });
                }
                const totalCoinsToAdd = pack.coins + pack.bonus;
                const result = await paymentService.processRecharge(userId, pack, vnpAmount, vnpTxnRef);
                if (!result.duplicate) {
                    try {
                        await Notification.create({ userId, type: 'RECHARGE', title: 'Nạp xu thành công', message: 'Bạn đã nạp thành công ' + totalCoinsToAdd + ' xu.', referenceId: packId, referenceType: 'RECHARGE' });
                    } catch (error) { console.error('Recharge notification error:', error); }
                }
                return res.json({ status: 'success', type: 'RECHARGE', message: 'Nạp xu thành công', data: { amount: totalCoinsToAdd, newBalance: result.coinBalance, level: result.level, levelUpOccurred: result.levelUpOccurred } });
            }

			if (purchaseMatch) {
				const orderRef = purchaseMatch[1];
				const userId = parseInt(purchaseMatch[2], 10);

				const outcome = await withTransaction(async (conn) => {
                    const order = await paymentModel.lockPurchaseOrder(conn, orderRef);
                    if (!order) throw { status: 404, error: 'Không tìm thấy đơn hàng tương ứng.' };
                    if (Number(order.userId) !== userId || Number(order.totalAmount) !== vnpAmount || order.paymentMethod !== 'VNPAY') {
                        throw { status: 400, error: 'Giao dịch không khớp đơn hàng.' };
                    }
                    const existing = await paymentModel.getTransactionByCode(vnpTxnRef, conn);
                    if (existing) {
                        if (existing.status === 'SUCCESS' && existing.type === 'PURCHASE' && Number(existing.userId) === userId && String(existing.orderId) === String(orderRef) && Number(existing.amount) === vnpAmount) return { duplicate: true };
                        throw { status: 409, error: 'Giao dịch đã được xử lý hoặc không khớp đơn hàng.' };
                    }
                    if (!['PENDING', 'PAYMENT_FAILED'].includes(order.status)) throw { status: 409, error: 'Trạng thái đơn hàng không cho phép thanh toán.' };
					const [orderItems] = await conn.execute(
						`SELECT oi.comicId, oi.quantity, oi.costPrice, c.isDigital, c.title
						FROM order_items oi
						JOIN comics c ON oi.comicId = c.id
						WHERE oi.orderId = ?
						ORDER BY oi.comicId ASC`,
						[orderRef],
					);

					// Nếu đơn đã bị tự động giải phóng kho do quá hạn ngay trước khi callback về,
					// thử giữ lại tồn kho một cách atomic để tránh overselling!
					if (Number(order.stockReserved) === 0) {
						const physicalItems = orderItems.filter(
							(it) => Number(it.isDigital) === 0,
						);
						let canReReserve = true;
						const lockedComics = [];

						for (const item of physicalItems) {
							const [cRows] = await conn.execute(
								'SELECT id, stockQuantity, costPrice FROM comics WHERE id = ? FOR UPDATE',
								[item.comicId],
							);
							if (
								cRows.length === 0 ||
								Number(cRows[0].stockQuantity) < Number(item.quantity)
							) {
								canReReserve = false;
								break;
							}
							lockedComics.push({ item, comic: cRows[0] });
						}

						if (!canReReserve) {
							await conn.execute(
								`INSERT INTO payment_transactions
									(userId, orderId, amount, status, type, description, transactionCode)
								VALUES (?, ?, ?, 'SUCCESS', 'PURCHASE', ?, ?)`,
								[
									userId,
									orderRef,
									vnpAmount,
									`Thanh toán đơn #${orderRef} (Hết hàng sau khi quá hạn - cần hoàn tiền)`,
									vnpTxnRef,
								],
							);
							await conn.execute(
								`UPDATE orders
								SET status = 'PAYMENT_FAILED',
									stockReserved = 0,
									paymentFailureReason = ?
								WHERE id = ?`,
								[
									'Đơn đã quá hạn và hết hàng trong kho khi VNPAY xác nhận. Vui lòng liên hệ hỗ trợ để hoàn tiền.',
									orderRef,
								],
							);
							return { outOfStockAfterExpiry: true };
						}

						for (const { item, comic } of lockedComics) {
							const stockBefore = Number(comic.stockQuantity);
							const stockAfter = stockBefore - Number(item.quantity);
							const unitCost = Number(item.costPrice || comic.costPrice || 0);
							await conn.execute(
								'UPDATE comics SET stockQuantity = ?, updatedAt = NOW() WHERE id = ?',
								[stockAfter, item.comicId],
							);
							await inventoryModel.insertInventoryTransactionTx(conn, {
								comicId: item.comicId,
								type: 'SALE',
								quantityChange: -Number(item.quantity),
								stockBefore,
								stockAfter,
								unitCost,
								totalCost: Number((Number(item.quantity) * unitCost).toFixed(2)),
								referenceType: 'ORDER',
								referenceId: Number(orderRef),
								note: `Tái giữ kho cho đơn VNPAY #${orderRef} khi thanh toán thành công`,
								createdBy: userId,
							});
						}
					}

					await conn.execute(
						`INSERT INTO payment_transactions
							(userId, orderId, amount, status, type, description, transactionCode)
						VALUES (?, ?, ?, 'SUCCESS', 'PURCHASE', ?, ?)`,
						[userId, orderRef, vnpAmount, `Thanh toán đơn hàng #${orderRef}`, vnpTxnRef],
					);

					await conn.execute(
						`UPDATE orders
						SET status = 'PAID', stockReserved = 1, paymentFailureReason = NULL, expiresAt = NULL
						WHERE id = ?`,
						[orderRef],
					);

					for (const item of orderItems) {
						await conn.execute(
							'UPDATE comics SET soldCount = soldCount + ? WHERE id = ?',
							[item.quantity, item.comicId],
						);
					}

					await conn.execute('DELETE FROM cart_items WHERE userId = ?', [userId]);

					return { success: true };
				});

				if (outcome.outOfStockAfterExpiry) {
					return res.json({
						status: 'error',
						type: 'PURCHASE',
						orderId: orderRef,
						message:
							'Đơn hàng đã quá thời gian giữ kho và sản phẩm vừa hết hàng. Giao dịch đã được ghi nhận để hỗ trợ hoàn tiền.',
					});
				}

				if (!outcome.duplicate) {
					await Notification.create({
						userId: userId,
						type: 'ORDER',
						title: 'Thanh toán thành công',
						message: `Đơn hàng <b>#${vnpTxnRef}</b> của bạn đã được thanh toán thành công.`,
						referenceId: parseInt(orderRef, 10) || 0,
						referenceType: 'ORDER',
					});
				}

				return res.json({
					status: 'success',
					type: 'PURCHASE',
					message: 'Thanh toán đơn hàng thành công',
					data: { orderId: orderRef, amount: vnpAmount },
				});
			}

			return res.status(400).json({
				status: 'error',
				message: 'Không nhận diện được loại giao dịch: ' + orderInfo,
			});
		} catch (error) {

			console.error('DB Update Error:', error);
			return res
				.status(error.status || 500)
				.json({ status: 'error', message: error.error || 'Lỗi cập nhật dữ liệu.' });
		}
	}

	// ------------------------------------------------------------------------
	// CASE 2: THANH TOÁN THẤT BẠI / KHÁCH HỦY (vnp_ResponseCode !== '00')
	// ------------------------------------------------------------------------
	const failReason =
		VNPAY_ERROR_MESSAGES[responseCode] ||
		`Giao dịch thanh toán thất bại (Mã lỗi VNPAY: ${responseCode || 'UNKNOWN'}).`;

	try {
		if (purchaseMatch) {
			const orderRef = purchaseMatch[1];
			const userId = parseInt(purchaseMatch[2], 10);

			const releaseResult = await withTransaction(async (conn) => {
                const order = await paymentModel.lockPurchaseOrder(conn, orderRef);
                if (!order || Number(order.userId) !== userId || Number(order.totalAmount) !== vnpAmount || order.paymentMethod !== 'VNPAY') throw { status: 400, error: 'Giao dịch không khớp đơn hàng.' };
                if (!['PENDING', 'PAYMENT_FAILED'].includes(order.status)) throw { status: 409, error: 'Đơn hàng đã được xử lý, không thể hoàn kho.' };
                const existing = await paymentModel.getTransactionByCode(vnpTxnRef, conn);
                if (existing && existing.status === 'SUCCESS') throw { status: 409, error: 'Giao dịch đã thanh toán thành công.' };

				const resRelease = await inventoryService.releaseOrderStockInTx(
					conn,
					orderRef,
					'PAYMENT_FAILED',
					failReason,
					userId,
				);

				if (vnpTxnRef) {
					const [existingTx] = await conn.execute(
						'SELECT id FROM payment_transactions WHERE transactionCode = ?',
						[vnpTxnRef],
					);
					if (existingTx.length === 0) {
						await conn.execute(
							`INSERT INTO payment_transactions
								(userId, orderId, amount, status, type, description, transactionCode)
							VALUES (?, ?, ?, 'FAILED', 'PURCHASE', ?, ?)`,
							[
								userId,
								orderRef,
								vnpAmount || 0,
								`Thanh toán đơn #${orderRef} thất bại: ${failReason}`,
								vnpTxnRef,
							],
						);
					}
				}

				return resRelease;
			});

			if (releaseResult.released) {
				try {
					await Notification.create({
						userId,
						type: 'ORDER',
						title: 'Thanh toán không thành công',
						message: `Đơn hàng <b>#${orderRef}</b> thanh toán thất bại (${failReason}). Số lượng truyện đã được hoàn lại kho.`,
						referenceId: parseInt(orderRef, 10) || 0,
						referenceType: 'ORDER',
					});
				} catch (notifErr) {
					console.error('Failed payment notification error:', notifErr);
				}
			}

			return res.json({
				status: 'error',
				type: 'PURCHASE',
				orderId: orderRef,
				responseCode,
				message: failReason,
			});
		}

		if (rechargeMatch) {
			const packId = parseInt(rechargeMatch[1], 10);
			const userId = parseInt(rechargeMatch[2], 10);
			if (vnpTxnRef) {
				const existingTx = await paymentModel.getTransactionByCode(vnpTxnRef);
				if (!existingTx) {
					await paymentModel.createTransactionRaw(
						userId,
						packId,
						vnpAmount || 0,
						'FAILED',
						'RECHARGE',
						`Nạp gói ${packId} thất bại: ${failReason}`,
						vnpTxnRef,
					);
				}
			}
			return res.json({
				status: 'error',
				type: 'RECHARGE',
				responseCode,
				message: failReason,
			});
		}
	} catch (err) {
		console.error('Handle VNPAY Failure Error:', err);
		return res.status(err.status || 500).json({ status: 'error', message: err.error || 'Lỗi cập nhật giao dịch.' });
	}

	return res.json({
		status: 'error',
		responseCode,
		message: failReason,
	});
};

module.exports = { createPaymentUrl, vnpayReturn };
