const adminNotificationModel = require('../models/adminNotificationModel');

const REPORT_TARGET_LABELS = {
	POST: 'bài viết',
	COMMENT: 'bình luận',
	CHAT_MESSAGE: 'tin nhắn chat',
};

const COMPLAINT_REASON_LABELS = {
	DAMAGED: 'Sách bị hư hỏng / rách',
	WRONG_ITEM: 'Giao sai truyện / sai tập',
	MISSING_ITEM: 'Giao thiếu sản phẩm',
	NOT_RECEIVED: 'Chưa nhận được hàng',
	LATE_DELIVERY: 'Giao hàng chậm',
	PAYMENT_ISSUE: 'Vấn đề thanh toán',
	DEDUCTED_NO_COINS: 'Đã trừ tiền nhưng chưa nhận Xu',
	WRONG_COIN_AMOUNT: 'Cộng thiếu Xu / Xu thưởng',
	DUPLICATE_CHARGE: 'Bị trừ tiền nhiều lần',
	VNPAY_ERROR: 'Lỗi cổng thanh toán VNPay',
	OTHER: 'Khiếu nại khác',
};

const truncateText = (value, maxLength = 80) => {
	if (!value) return '';
	const trimmed = String(value).trim();
	if (trimmed.length <= maxLength) return trimmed;
	return `${trimmed.slice(0, maxLength - 1)}…`;
};

const getAdminNotificationsSummary = async () => {
	const { counts, recent } = await adminNotificationModel.getAdminNotificationRawData();

	const supportTotal = counts.contact + counts.complaints;
	const moderationTotal = counts.avatars + counts.reports;
	const totalCount = supportTotal + moderationTotal + counts.orders;

	const items = [];

	for (const row of recent.contacts) {
		items.push({
			id: `contact-${row.id}`,
			category: 'contact',
			group: 'support',
			title: `Góp ý mới từ ${row.name || 'Khách hàng'}`,
			description: truncateText(row.subject || row.message || 'Tin nhắn liên hệ mới'),
			createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
		});
	}

	for (const row of recent.complaints) {
		const reasonLabel = COMPLAINT_REASON_LABELS[row.reason] || 'Khiếu nại mới';
		const statusLabel = row.status === 'PROCESSING' ? 'Đang xử lý' : 'Chờ tiếp nhận';
		const isRecharge = row.complaintType === 'RECHARGE';
		const title = isRecharge
			? `Khiếu nại nạp xu ${row.transactionCode || `#${row.id}`} (${statusLabel})`
			: `Khiếu nại đơn #${row.orderId} (${statusLabel})`;
		items.push({
			id: `complaint-${row.id}`,
			category: 'complaints',
			group: 'support',
			title,
			description: truncateText(
				`${row.fullName || 'Khách hàng'} • ${reasonLabel}`,
			),
			createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
		});
	}

	for (const row of recent.reports) {
		const targetLabel = REPORT_TARGET_LABELS[row.targetType] || 'nội dung';
		items.push({
			id: `report-${row.id}`,
			category: 'reports',
			group: 'moderation',
			title: `Báo cáo vi phạm ${targetLabel}`,
			description: truncateText(
				`${row.reporterName || 'Người dùng'}: ${row.reason || 'Cần kiểm duyệt'}`,
			),
			createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
		});
	}

	for (const row of recent.avatars) {
		items.push({
			id: `avatar-${row.id}`,
			category: 'avatars',
			group: 'moderation',
			title: `Yêu cầu duyệt avatar`,
			description: truncateText(`${row.fullName || 'Người dùng'} (${row.email || `#${row.id}`})`),
			createdAt: null,
		});
	}

	for (const row of recent.orders) {
		const amountText = Number(row.totalAmount || 0).toLocaleString('vi-VN');
		items.push({
			id: `order-${row.id}`,
			category: 'orders',
			group: 'orders',
			title: `Đơn hàng #${row.id} chờ xử lý`,
			description: truncateText(
				`${row.fullName || 'Khách hàng'} • ${amountText} đ (${row.paymentMethod || 'COD'})`,
			),
			createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
		});
	}

	items.sort((a, b) => {
		const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
		const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
		return timeB - timeA;
	});

	return {
		counts: {
			...counts,
			support: supportTotal,
			moderation: moderationTotal,
		},
		totalCount,
		items: items.slice(0, 20),
		updatedAt: new Date().toISOString(),
	};
};

module.exports = {
	getAdminNotificationsSummary,
};
