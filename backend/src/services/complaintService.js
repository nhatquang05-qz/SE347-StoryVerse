const complaintModel = require('../models/complaintModel');
const Notification = require('../models/notificationModel');

const ALLOWED_ORDER_STATUSES_FOR_COMPLAINT = new Set(['DELIVERED', 'COMPLETED', 'SUCCESS']);

const ALLOWED_REASONS = new Set([
	'DAMAGED',
	'WRONG_ITEM',
	'MISSING_ITEM',
	'NOT_RECEIVED',
	'OTHER',
]);

const ALLOWED_REQUESTED_RESOLUTIONS = new Set(['REFUND', 'REPLACE', 'PARTIAL_REFUND', 'OTHER']);

const ALLOWED_COMPLAINT_STATUSES = new Set(['PENDING', 'PROCESSING', 'RESOLVED', 'REJECTED']);

const ALLOWED_RESOLUTION_TYPES = new Set(['REFUND', 'REPLACE', 'PARTIAL_REFUND', 'OTHER']);

const RESOLUTION_TYPE_LABELS = {
	REFUND: 'Hoàn tiền toàn phần',
	REPLACE: 'Đổi mới / gửi bù sản phẩm',
	PARTIAL_REFUND: 'Hoàn tiền một phần / Tặng voucher hỗ trợ',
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

	const trimmedReply = typeof adminReply === 'string' ? adminReply.trim() : '';
	if ((status === 'RESOLVED' || status === 'REJECTED') && trimmedReply.length < 5) {
		throw {
			status: 400,
			error: 'Vui lòng nhập nội dung phản hồi rõ ràng cho khách hàng trước khi chốt kết quả.',
		};
	}

	let normalizedResolutionType = null;
	if (status === 'RESOLVED') {
		if (!ALLOWED_RESOLUTION_TYPES.has(resolutionType)) {
			throw {
				status: 400,
				error: 'Vui lòng chọn phương án giải quyết khi chấp nhận khiếu nại.',
			};
		}
		normalizedResolutionType = resolutionType;
	}

	const markResolved = status === 'RESOLVED' || status === 'REJECTED';

	await complaintModel.updateComplaintStatusRaw({
		id: numericId,
		adminReply: trimmedReply || null,
		status,
		resolutionType: normalizedResolutionType,
		adminId,
		markResolved,
	});

	const updatedComplaint = await complaintModel.getComplaintByIdRaw(numericId);

	if (updatedComplaint) {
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

	return { complaint: updatedComplaint };
};

module.exports = {
	createComplaintService,
	getComplaintByOrderService,
	getAllComplaintsService,
	adminReplyComplaintService,
};
