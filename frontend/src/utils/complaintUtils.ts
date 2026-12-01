import type {
	AnyComplaintResolution,
	ComplaintReason,
	ComplaintResolution,
	ComplaintStatus,
	RechargeComplaintReason,
	RechargeComplaintResolution,
} from '../types/complaintTypes';

export interface ComplaintOption<T extends string> {
	value: T;
	label: string;
	description: string;
}

export const COMPLAINT_REASON_OPTIONS: ComplaintOption<ComplaintReason>[] = [
	{
		value: 'DAMAGED',
		label: 'Sản phẩm bị hư hỏng / rách / móp méo',
		description: 'Bìa, gáy sách hoặc trang truyện bị rách, ướt, cong vênh khi nhận hàng.',
	},
	{
		value: 'WRONG_ITEM',
		label: 'Giao sai sản phẩm / sai tập',
		description: 'Sản phẩm nhận được không đúng tựa truyện hoặc số tập đã đặt.',
	},
	{
		value: 'MISSING_ITEM',
		label: 'Thiếu sản phẩm so với đơn đặt',
		description: 'Số lượng sách nhận được ít hơn so với hóa đơn đơn hàng.',
	},
	{
		value: 'NOT_RECEIVED',
		label: 'Chưa nhận được hàng dù hệ thống báo đã giao',
		description: 'Đơn đã chuyển trạng thái giao hàng nhưng bạn chưa nhận được kiện hàng.',
	},
	{
		value: 'OTHER',
		label: 'Vấn đề khác',
		description: 'Các vấn đề khác liên quan đến đơn hàng và chất lượng phục vụ.',
	},
];

export const RECHARGE_COMPLAINT_REASON_OPTIONS: ComplaintOption<RechargeComplaintReason>[] = [
	{
		value: 'DEDUCTED_NO_COINS',
		label: 'Đã trừ tiền nhưng chưa nhận được Xu',
		description: 'Tài khoản ngân hàng/VNPay đã bị trừ tiền nhưng số dư Xu chưa được cộng.',
	},
	{
		value: 'WRONG_COIN_AMOUNT',
		label: 'Cộng thiếu Xu / thiếu Xu thưởng (Bonus)',
		description: 'Số Xu nhận được ít hơn so với mô tả của gói nạp đã thanh toán.',
	},
	{
		value: 'DUPLICATE_CHARGE',
		label: 'Bị trừ tiền nhiều lần cho 1 giao dịch',
		description: 'Ngân hàng ghi nhận trừ tiền trùng lặp cho cùng một lần nạp xu.',
	},
	{
		value: 'VNPAY_ERROR',
		label: 'Lỗi cổng thanh toán VNPay / treo giao dịch',
		description: 'Giao dịch bị gián đoạn, báo lỗi hoặc quay về trang thanh toán không thành công.',
	},
	{
		value: 'OTHER',
		label: 'Vấn đề nạp xu khác',
		description: 'Các sự cố khác phát sinh trong quá trình nạp xu vào tài khoản.',
	},
];

export const COMPLAINT_RESOLUTION_OPTIONS: ComplaintOption<ComplaintResolution>[] = [
	{
		value: 'REPLACE',
		label: 'Đổi mới / gửi bù sản phẩm',
		description: 'Gửi lại sản phẩm nguyên vẹn hoặc gửi bù phần hàng còn thiếu.',
	},
	{
		value: 'REFUND',
		label: 'Hoàn tiền toàn phần',
		description: 'Hoàn lại toàn bộ giá trị đơn hàng về phương thức thanh toán / tài khoản.',
	},
	{
		value: 'PARTIAL_REFUND',
		label: 'Hoàn tiền một phần / Tặng voucher hỗ trợ',
		description: 'Giữ lại sản phẩm và nhận hoàn tiền một phần hoặc mã giảm giá bồi thường.',
	},
	{
		value: 'OTHER',
		label: 'Giải pháp hỗ trợ khác',
		description: 'Trao đổi trực tiếp phương án phù hợp nhất với đội ngũ StoryVerse.',
	},
];

export const RECHARGE_COMPLAINT_RESOLUTION_OPTIONS: ComplaintOption<RechargeComplaintResolution>[] =
	[
		{
			value: 'ADD_COINS',
			label: 'Cộng bù Xu vào tài khoản',
			description: 'Đối soát giao dịch và cộng đủ số Xu (kèm Xu thưởng) vào ví StoryVerse.',
		},
		{
			value: 'REFUND',
			label: 'Hoàn tiền về tài khoản / VNPay',
			description: 'Hoàn lại số tiền đã thanh toán về tài khoản ngân hàng hoặc ví thanh toán.',
		},
		{
			value: 'OTHER',
			label: 'Giải pháp hỗ trợ khác',
			description: 'Trao đổi trực tiếp với bộ phận hỗ trợ giao dịch của StoryVerse.',
		},
	];

export const COMPLAINT_STATUS_META: Record<
	ComplaintStatus,
	{ label: string; shortLabel: string; description: string; badgeClass: string }
> = {
	PENDING: {
		label: 'Chờ tiếp nhận',
		shortLabel: 'Chờ tiếp nhận',
		description: 'Yêu cầu của bạn đã được ghi nhận và đang chờ bộ phận CSKH kiểm tra.',
		badgeClass: 'pending',
	},
	PROCESSING: {
		label: 'Đang xác minh & xử lý',
		shortLabel: 'Đang xử lý',
		description: 'StoryVerse đang đối chiếu giao dịch và minh chứng để đưa ra phương án hỗ trợ.',
		badgeClass: 'processing',
	},
	RESOLVED: {
		label: 'Đã giải quyết',
		shortLabel: 'Đã giải quyết',
		description: 'Khiếu nại đã được chấp nhận và chốt phương án xử lý bên dưới.',
		badgeClass: 'resolved',
	},
	REJECTED: {
		label: 'Đã từ chối',
		shortLabel: 'Đã từ chối',
		description: 'Khiếu nại không đủ điều kiện chấp nhận. Vui lòng xem lý do từ Admin.',
		badgeClass: 'rejected',
	},
};

export interface AdminReplyTemplate {
	label: string;
	status: ComplaintStatus;
	resolutionType?: AnyComplaintResolution;
	text: string;
}

export const ADMIN_REPLY_TEMPLATES: AdminReplyTemplate[] = [
	{
		label: 'Đang xác minh',
		status: 'PROCESSING',
		text: 'StoryVerse đã tiếp nhận khiếu nại và hình ảnh minh chứng của bạn. Chúng tôi đang làm việc với bộ phận kho/vận chuyển để xác minh và sẽ phản hồi kết quả trong vòng 24 giờ.',
	},
	{
		label: 'Chấp nhận đổi / gửi bù',
		status: 'RESOLVED',
		resolutionType: 'REPLACE',
		text: 'StoryVerse chân thành xin lỗi về sự cố với đơn hàng của bạn. Chúng tôi chấp nhận gửi bù/đổi mới sản phẩm nguyên vẹn trong 2–3 ngày làm việc tới (miễn phí vận chuyển).',
	},
	{
		label: 'Chấp nhận hoàn tiền',
		status: 'RESOLVED',
		resolutionType: 'REFUND',
		text: 'StoryVerse xác nhận sự cố hợp lệ và chấp nhận hoàn tiền cho đơn hàng của bạn. Bộ phận kế toán sẽ xử lý hoàn tiền trong 1–3 ngày làm việc và thông báo khi hoàn tất.',
	},
	{
		label: 'Từ chối (thiếu minh chứng)',
		status: 'REJECTED',
		text: 'Rất tiếc StoryVerse chưa thể chấp nhận khiếu nại do minh chứng cung cấp chưa thể hiện rõ tình trạng sản phẩm/kiện hàng lúc nhận. Nếu cần hỗ trợ thêm, vui lòng liên hệ CSKH kèm thông tin bổ sung.',
	},
];

export const ADMIN_RECHARGE_REPLY_TEMPLATES: AdminReplyTemplate[] = [
	{
		label: 'Đang đối soát VNPay',
		status: 'PROCESSING',
		text: 'StoryVerse đã tiếp nhận khiếu nại nạp xu và biên lai của bạn. Chúng tôi đang đối soát giao dịch với cổng thanh toán VNPay/ngân hàng và sẽ phản hồi kết quả trong vòng 24 giờ.',
	},
	{
		label: 'Chấp nhận cộng bù Xu',
		status: 'RESOLVED',
		resolutionType: 'ADD_COINS',
		text: 'StoryVerse đã đối soát thành công giao dịch nạp xu của bạn và tiến hành cộng bù Xu trực tiếp vào tài khoản. Xin lỗi bạn vì sự bất tiện này!',
	},
	{
		label: 'Chấp nhận hoàn tiền',
		status: 'RESOLVED',
		resolutionType: 'REFUND',
		text: 'StoryVerse xác nhận giao dịch bị trừ tiền trùng/lỗi và đã chuyển yêu cầu hoàn tiền về tài khoản thanh toán của bạn. Tiền sẽ về trong 1–3 ngày làm việc.',
	},
	{
		label: 'Từ chối (chưa ghi nhận tiền)',
		status: 'REJECTED',
		text: 'Qua đối soát với cổng thanh toán VNPay, hệ thống chưa ghi nhận khoản tiền thành công cho mã giao dịch này (hoặc giao dịch đã được cộng Xu đầy đủ). Vui lòng kiểm tra lại sao kê ngân hàng hoặc gửi thêm ảnh biên lai chi tiết.',
	},
];

/**
 * Chuẩn hóa trường images từ backend (có thể là mảng string[] từ cột JSON MySQL,
 * chuỗi JSON đã stringify, hoặc URL đơn lẻ) thành mảng URL hợp lệ.
 */
export const parseComplaintImages = (rawImages: unknown): string[] => {
	if (Array.isArray(rawImages)) {
		return rawImages
			.filter((item): item is string => typeof item === 'string' && item.trim() !== '')
			.map((item) => item.trim());
	}

	if (typeof rawImages === 'string') {
		const trimmed = rawImages.trim();
		if (!trimmed) return [];
		try {
			const parsed: unknown = JSON.parse(trimmed);
			if (Array.isArray(parsed)) {
				return parsed
					.filter(
						(item): item is string => typeof item === 'string' && item.trim() !== '',
					)
					.map((item) => item.trim());
			}
			if (typeof parsed === 'string' && parsed.trim() !== '') {
				return [parsed.trim()];
			}
			return [];
		} catch {
			return trimmed.startsWith('http') || trimmed.startsWith('/') ? [trimmed] : [];
		}
	}

	return [];
};

export const getComplaintReasonLabel = (reason?: string | null): string => {
	const foundOrder = COMPLAINT_REASON_OPTIONS.find((opt) => opt.value === reason);
	if (foundOrder) return foundOrder.label;
	const foundRecharge = RECHARGE_COMPLAINT_REASON_OPTIONS.find((opt) => opt.value === reason);
	if (foundRecharge) return foundRecharge.label;
	return 'Vấn đề khác';
};

export const getComplaintResolutionLabel = (resolution?: string | null): string => {
	if (!resolution) return 'Chưa xác định';
	const foundOrder = COMPLAINT_RESOLUTION_OPTIONS.find((opt) => opt.value === resolution);
	if (foundOrder) return foundOrder.label;
	const foundRecharge = RECHARGE_COMPLAINT_RESOLUTION_OPTIONS.find(
		(opt) => opt.value === resolution,
	);
	if (foundRecharge) return foundRecharge.label;
	return 'Giải pháp hỗ trợ khác';
};

export const getComplaintStatusMeta = (status?: string | null) => {
	if (status && status in COMPLAINT_STATUS_META) {
		return COMPLAINT_STATUS_META[status as ComplaintStatus];
	}
	return COMPLAINT_STATUS_META.PENDING;
};

/**
 * Trả về chỉ số bước hiện tại trong thanh tiến độ 3 bước:
 * 0 = Đã gửi & chờ tiếp nhận (PENDING)
 * 1 = Đang xác minh & xử lý (PROCESSING)
 * 2 = Đã chốt kết quả (RESOLVED / REJECTED)
 */
export const getComplaintStepIndex = (status?: string | null): number => {
	switch (status) {
		case 'PROCESSING':
			return 1;
		case 'RESOLVED':
		case 'REJECTED':
			return 2;
		default:
			return 0;
	}
};

export const canCreateComplaintForOrderStatus = (orderStatus?: string | null): boolean => {
	return orderStatus === 'DELIVERED' || orderStatus === 'COMPLETED' || orderStatus === 'SUCCESS';
};
