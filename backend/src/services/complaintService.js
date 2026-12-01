const complaintModel = require('../models/complaintModel');
const paymentModel = require('../models/paymentModel');
const packModel = require('../models/packModel');
const Notification = require('../models/notificationModel');
const { withTransaction } = require('../db/connection');
const { addCoinExperience } = require('../utils/experience');

const ALLOWED_ORDER_STATUSES_FOR_COMPLAINT = new Set(['DELIVERED', 'COMPLETED', 'SUCCESS']);

const ALLOWED_REASONS = new Set([
	'DAMAGED',
	'WRONG_ITEM',
	'MISSING_ITEM',
	'NOT_RECEIVED',
	'OTHER',
]);

const ALLOWED_RECHARGE_REASONS = new Set([
	'DEDUCTED_NO_COINS',
	'WRONG_COIN_AMOUNT',
	'DUPLICATE_CHARGE',
	'VNPAY_ERROR',
	'OTHER',
]);

const ALLOWED_REQUESTED_RESOLUTIONS = new Set(['REFUND', 'REPLACE', 'PARTIAL_REFUND', 'OTHER']);

const ALLOWED_RECHARGE_RESOLUTIONS = new Set(['ADD_COINS', 'REFUND', 'OTHER']);

const ALLOWED_COMPLAINT_STATUSES = new Set(['PENDING', 'PROCESSING', 'RESOLVED', 'REJECTED']);

const ALLOWED_RESOLUTION_TYPES = new Set(['REFUND', 'REPLACE', 'PARTIAL_REFUND', 'OTHER']);

const RESOLUTION_TYPE_LABELS = {
	REFUND: 'Hoàn tiền toàn phần',
	REPLACE: 'Đổi mới / gửi bù sản phẩm',
	PARTIAL_REFUND: 'Hoàn tiền một phần / Tặng voucher hỗ trợ',
	ADD_COINS: 'Cộng bù Xu vào tài khoản',
	OTHER: 'Giải pháp hỗ trợ khác',
};

const createComplaintService = async ({
	userId,
	orderId,
	reason,
	requestedResolution,
	description,
	images,
	video,
}) => {
	const numericOrderId = Number(orderId);
	if (!Number.isInteger(numericOrderId) || numericOrderId <= 0) {
		throw { status: 400, error: 'Mã đơn hàng không hợp lệ.' };
	}

	const trimmedDescription = typeof description === 'string' ? description.trim() : '';
	if (trimmedDescription.length < 10) {
		throw {
			status: 400,
			error: 'Vui lòng mô tả chi tiết vấn đề tối thiểu 10 ký tự để StoryVerse hỗ trợ nhanh nhất.',
		};
	}

	const normalizedReason = ALLOWED_REASONS.has(reason) ? reason : 'OTHER';
	const normalizedRequestedResolution = ALLOWED_REQUESTED_RESOLUTIONS.has(requestedResolution)
		? requestedResolution
		: 'OTHER';

	const order = await complaintModel.getOrderForComplaintRaw(numericOrderId, userId);
	if (!order) {
		throw { status: 404, error: 'Không tìm thấy đơn hàng.' };
	}

	if (!ALLOWED_ORDER_STATUSES_FOR_COMPLAINT.has(order.status)) {
		throw {
			status: 400,
			error: 'Chỉ có thể gửi khiếu nại cho đơn hàng đã giao đến nơi hoặc đã hoàn thành.',
		};
	}

	const existing = await complaintModel.getComplaintByOrderRaw(numericOrderId);
	if (existing) {
		throw { status: 400, error: 'Đơn hàng này đã có khiếu nại trước đó.' };
	}

	const normalizedImages = complaintModel.parseImagesField(images).slice(0, 5);
	const normalizedVideo = typeof video === 'string' && video.trim() !== '' ? video.trim() : null;

	const complaintId = await complaintModel.createComplaintRaw({
		userId,
		orderId: numericOrderId,
		reason: normalizedReason,
		requestedResolution: normalizedRequestedResolution,
		description: trimmedDescription,
		images: normalizedImages,
		video: normalizedVideo,
	});

	const complaint = await complaintModel.getComplaintByIdRaw(complaintId);
	return { complaint };
};

const createRechargeComplaintService = async ({
	userId,
	transactionId,
	transactionCode,
	packId,
	rechargeAmount,
	reason,
	requestedResolution,
	description,
	images,
	video,
}) => {
	const trimmedDescription = typeof description === 'string' ? description.trim() : '';
	if (trimmedDescription.length < 10) {
		throw {
			status: 400,
			error: 'Vui lòng mô tả chi tiết sự cố nạp xu tối thiểu 10 ký tự để StoryVerse đối soát nhanh nhất.',
		};
	}

	const normalizedReason = ALLOWED_RECHARGE_REASONS.has(reason) ? reason : 'OTHER';
	const normalizedRequestedResolution = ALLOWED_RECHARGE_RESOLUTIONS.has(requestedResolution)
		? requestedResolution
		: 'ADD_COINS';

	let resolvedTransactionId = null;
	let resolvedTransactionCode =
		typeof transactionCode === 'string' && transactionCode.trim() !== ''
			? transactionCode.trim().slice(0, 100)
			: null;
	let resolvedPackId = null;
	let resolvedAmount = null;

	if (transactionId !== undefined && transactionId !== null && transactionId !== '') {
		const numericTxId = Number(transactionId);
		if (!Number.isInteger(numericTxId) || numericTxId <= 0) {
			throw { status: 400, error: 'Mã giao dịch nạp xu không hợp lệ.' };
		}
		const tx = await complaintModel.getRechargeTransactionForComplaintRaw(numericTxId, userId);
		if (!tx) {
			throw { status: 404, error: 'Không tìm thấy giao dịch nạp xu tương ứng.' };
		}
		const existing = await complaintModel.getRechargeComplaintByTransactionIdRaw(numericTxId);
		if (existing) {
			throw { status: 400, error: 'Giao dịch nạp xu này đã có khiếu nại trước đó.' };
		}
		resolvedTransactionId = numericTxId;
		resolvedTransactionCode = tx.transactionCode || resolvedTransactionCode;
		resolvedAmount = Number(tx.amount || 0);

		const txPackId = Number(tx.orderId);
		if (Number.isInteger(txPackId) && txPackId > 0) {
			const pack = await packModel.getPackById(txPackId);
			if (pack) {
				resolvedPackId = Number(pack.id);
			}
		}
	} else {
		if (packId !== undefined && packId !== null && packId !== '') {
			const numericPackId = Number(packId);
			if (!Number.isInteger(numericPackId) || numericPackId <= 0) {
				throw { status: 400, error: 'Gói nạp xu không hợp lệ.' };
			}
			const pack = await packModel.getPackById(numericPackId);
			if (!pack) {
				throw { status: 404, error: 'Không tìm thấy gói nạp xu đã chọn.' };
			}
			resolvedPackId = Number(pack.id);
			resolvedAmount = Number(pack.price || 0);
		}

		if (rechargeAmount !== undefined && rechargeAmount !== null && rechargeAmount !== '') {
			const numericAmount = Number(rechargeAmount);
			if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
				throw { status: 400, error: 'Số tiền giao dịch phải lớn hơn 0.' };
			}
			resolvedAmount = numericAmount;
		}

		if (!resolvedTransactionCode && !resolvedPackId && !resolvedAmount) {
			throw {
				status: 400,
				error: 'Vui lòng cung cấp mã giao dịch, gói nạp hoặc số tiền đã thanh toán để StoryVerse đối soát.',
			};
		}
	}

	const normalizedImages = complaintModel.parseImagesField(images).slice(0, 5);
	const normalizedVideo = typeof video === 'string' && video.trim() !== '' ? video.trim() : null;

	const complaintId = await complaintModel.createRechargeComplaintRaw({
		userId,
		transactionId: resolvedTransactionId,
		transactionCode: resolvedTransactionCode,
		packId: resolvedPackId,
		rechargeAmount: resolvedAmount,
		reason: normalizedReason,
		requestedResolution: normalizedRequestedResolution,
		description: trimmedDescription,
		images: normalizedImages,
		video: normalizedVideo,
	});

	const complaint = await complaintModel.getComplaintByIdRaw(complaintId);
	return { complaint };
};

const getMyRechargeComplaintsService = async ({ userId }) => {
	return complaintModel.getMyRechargeComplaintsRaw(userId);
};

const getComplaintByOrderService = async ({ orderId, userId }) => {
	const numericOrderId = Number(orderId);
	if (!Number.isInteger(numericOrderId) || numericOrderId <= 0) {
		throw { status: 400, error: 'Mã đơn hàng không hợp lệ.' };
	}

	const complaint = await complaintModel.getComplaintByOrderRaw(numericOrderId);
	if (complaint && Number(complaint.userId) !== Number(userId)) {
		throw { status: 404, error: 'Không tìm thấy khiếu nại.' };
	}
	return { complaint };
};

const getAllComplaintsService = async () => {
	return complaintModel.getAllComplaintsRaw();
};

const adminReplyComplaintService = async ({
	id,
	adminId,
	adminReply,
	status,
	resolutionType,
	compensateCoins,
}) => {
	const numericId = Number(id);
	if (!Number.isInteger(numericId) || numericId <= 0) {
		throw { status: 400, error: 'Mã khiếu nại không hợp lệ.' };
	}

	if (!ALLOWED_COMPLAINT_STATUSES.has(status)) {
		throw { status: 400, error: 'Trạng thái xử lý khiếu nại không hợp lệ.' };
	}

	const existing = await complaintModel.getComplaintByIdRaw(numericId);
	if (!existing) {
		throw { status: 404, error: 'Không tìm thấy khiếu nại.' };
	}

	const isRecharge = existing.complaintType === 'RECHARGE';

	const trimmedReply = typeof adminReply === 'string' ? adminReply.trim() : '';
	if ((status === 'RESOLVED' || status === 'REJECTED') && trimmedReply.length < 5) {
		throw {
			status: 400,
			error: 'Vui lòng nhập nội dung phản hồi rõ ràng cho khách hàng trước khi chốt kết quả.',
		};
	}

	let normalizedResolutionType = null;
	if (status === 'RESOLVED') {
		const allowedResolutions = isRecharge
			? ALLOWED_RECHARGE_RESOLUTIONS
			: ALLOWED_RESOLUTION_TYPES;
		if (!allowedResolutions.has(resolutionType)) {
			throw {
				status: 400,
				error: 'Vui lòng chọn phương án giải quyết khi chấp nhận khiếu nại.',
			};
		}
		normalizedResolutionType = resolutionType;
	}

	const markResolved = status === 'RESOLVED' || status === 'REJECTED';
	let creditedCoinsNow = 0;

	if (isRecharge && status === 'RESOLVED' && normalizedResolutionType === 'ADD_COINS') {
		await withTransaction(async (conn) => {
			const locked = await complaintModel.lockComplaintByIdTx(conn, numericId);
			if (!locked) {
				throw { status: 404, error: 'Không tìm thấy khiếu nại.' };
			}

			if (!locked.compensatedAt) {
				const numericCoins = Number(compensateCoins);
				if (
					!Number.isSafeInteger(numericCoins) ||
					numericCoins < 1 ||
					numericCoins > 10000000
				) {
					throw {
						status: 400,
						error: 'Vui lòng nhập số Xu cộng bù hợp lệ (từ 1 đến 10.000.000 Xu).',
					};
				}

				const user = await paymentModel.lockRechargeUser(conn, locked.userId);
				if (!user) {
					throw { status: 404, error: 'Không tìm thấy tài khoản người dùng để cộng Xu.' };
				}

				const newBalance = Number(user.coinBalance || 0) + numericCoins;
				if (!Number.isSafeInteger(newBalance)) {
					throw { status: 400, error: 'Số dư Xu sau cộng bù không hợp lệ.' };
				}

				const progress = addCoinExperience(user.level, user.exp, numericCoins);
				await paymentModel.saveRechargeProgress(
					conn,
					locked.userId,
					newBalance,
					progress.level,
					progress.exp,
				);

				await complaintModel.updateComplaintStatusTx(conn, {
					id: numericId,
					adminReply: trimmedReply || null,
					status,
					resolutionType: normalizedResolutionType,
					adminId,
					markResolved,
					compensatedCoins: numericCoins,
					markCompensated: true,
				});

				creditedCoinsNow = numericCoins;
			} else {
				await complaintModel.updateComplaintStatusTx(conn, {
					id: numericId,
					adminReply: trimmedReply || null,
					status,
					resolutionType: normalizedResolutionType,
					adminId,
					markResolved,
					compensatedCoins: null,
					markCompensated: false,
				});
			}
		});
	} else {
		await complaintModel.updateComplaintStatusRaw({
			id: numericId,
			adminReply: trimmedReply || null,
			status,
			resolutionType: normalizedResolutionType,
			adminId,
			markResolved,
			compensatedCoins: null,
			markCompensated: false,
		});
	}

	const updatedComplaint = await complaintModel.getComplaintByIdRaw(numericId);

	if (updatedComplaint) {
		if (isRecharge) {
			const codeDisplay = updatedComplaint.transactionCode || `#${updatedComplaint.id}`;
			let title = 'Cập nhật khiếu nại nạp xu';
			let message = `Khiếu nại nạp xu ${codeDisplay} đã được cập nhật. Vui lòng kiểm tra chi tiết tại trang Nạp Xu.`;

			if (status === 'PROCESSING') {
				title = 'Khiếu nại nạp xu đang được đối soát';
				message = `StoryVerse đã tiếp nhận và đang đối soát giao dịch nạp xu ${codeDisplay}.`;
			} else if (status === 'RESOLVED') {
				if (creditedCoinsNow > 0) {
					title = 'Khiếu nại nạp xu đã được cộng bù Xu';
					message = `Khiếu nại nạp xu ${codeDisplay} đã được chấp nhận. Hệ thống đã cộng bù +${creditedCoinsNow.toLocaleString('vi-VN')} Xu vào ví của bạn.`;
				} else {
					const resolutionLabel =
						RESOLUTION_TYPE_LABELS[normalizedResolutionType] || 'Đã xử lý';
					title = 'Khiếu nại nạp xu đã được giải quyết';
					message = `Khiếu nại nạp xu ${codeDisplay} đã được chấp nhận (${resolutionLabel}). Vui lòng xem phản hồi từ StoryVerse.`;
				}
			} else if (status === 'REJECTED') {
				title = 'Kết quả khiếu nại nạp xu';
				message = `Khiếu nại nạp xu ${codeDisplay} chưa được chấp nhận. Vui lòng xem lý do chi tiết từ StoryVerse.`;
			}

			await Notification.create({
				userId: updatedComplaint.userId,
				type: 'RECHARGE',
				title,
				message,
				referenceId: updatedComplaint.packId || updatedComplaint.id,
				referenceType: 'RECHARGE',
				imageUrl: null,
			});
		} else {
			const codeDisplay = updatedComplaint.transactionCode || `#${updatedComplaint.orderId}`;
			let title = 'Cập nhật khiếu nại đơn hàng';
			let message = `Khiếu nại của đơn hàng ${codeDisplay} đã được cập nhật. Nhấn để xem chi tiết.`;

			if (status === 'PROCESSING') {
				title = 'Khiếu nại đang được xử lý';
				message = `StoryVerse đã tiếp nhận và đang xác minh khiếu nại cho đơn hàng ${codeDisplay}.`;
			} else if (status === 'RESOLVED') {
				const resolutionLabel =
					RESOLUTION_TYPE_LABELS[normalizedResolutionType] || 'Đã xử lý';
				title = 'Khiếu nại đã được giải quyết';
				message = `Khiếu nại đơn hàng ${codeDisplay} đã được chấp nhận (${resolutionLabel}). Nhấn để xem phản hồi chi tiết.`;
			} else if (status === 'REJECTED') {
				title = 'Kết quả khiếu nại đơn hàng';
				message = `Khiếu nại đơn hàng ${codeDisplay} không được chấp nhận. Nhấn để xem lý do chi tiết từ StoryVerse.`;
			}

			await Notification.create({
				userId: updatedComplaint.userId,
				type: 'ORDER',
				title,
				message,
				referenceId: updatedComplaint.orderId,
				referenceType: 'ORDER',
				imageUrl: null,
			});
		}
	}

	return { complaint: updatedComplaint, creditedCoinsNow };
};

module.exports = {
	createComplaintService,
	createRechargeComplaintService,
	getMyRechargeComplaintsService,
	getComplaintByOrderService,
	getAllComplaintsService,
	adminReplyComplaintService,
};
