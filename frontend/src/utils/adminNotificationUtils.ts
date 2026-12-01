import type {
	AdminNotificationCategory,
	AdminNotificationCounts,
	AdminNotificationGroup,
	AdminNotificationItem,
} from '../types/adminNotificationTypes';

export const EMPTY_ADMIN_NOTIFICATION_COUNTS: AdminNotificationCounts = {
	contact: 0,
	complaints: 0,
	avatars: 0,
	reports: 0,
	orders: 0,
	support: 0,
	moderation: 0,
};

export const formatBadgeCount = (count: number | undefined | null): string => {
	const safeCount = Number(count || 0);
	if (!Number.isFinite(safeCount) || safeCount <= 0) return '';
	if (safeCount > 99) return '99+';
	return String(Math.floor(safeCount));
};

export const getSidebarGroupCount = (
	groupId: string,
	counts?: Partial<AdminNotificationCounts> | null,
): number => {
	if (!counts) return 0;
	if (groupId === 'support') {
		return Math.max(0, Number(counts.contact || 0)) + Math.max(0, Number(counts.complaints || 0));
	}
	if (groupId === 'moderation') {
		return Math.max(0, Number(counts.avatars || 0)) + Math.max(0, Number(counts.reports || 0));
	}
	if (groupId === 'orders') {
		return Math.max(0, Number(counts.orders || 0));
	}
	return 0;
};

export const getSidebarViewCount = (
	view: string,
	counts?: Partial<AdminNotificationCounts> | null,
): number => {
	if (!counts) return 0;
	switch (view) {
		case 'contact':
			return Math.max(0, Number(counts.contact || 0));
		case 'complaints':
			return Math.max(0, Number(counts.complaints || 0));
		case 'avatars':
			return Math.max(0, Number(counts.avatars || 0));
		case 'reports':
			return Math.max(0, Number(counts.reports || 0));
		case 'orders':
			return Math.max(0, Number(counts.orders || 0));
		default:
			return 0;
	}
};

export const getCategoryLabel = (category: AdminNotificationCategory): string => {
	switch (category) {
		case 'contact':
			return 'Hộp thư góp ý';
		case 'complaints':
			return 'Khiếu nại';
		case 'avatars':
			return 'Duyệt Avatar';
		case 'reports':
			return 'Báo cáo vi phạm';
		case 'orders':
			return 'Đơn hàng';
	}
};

export const filterNotificationItemsByGroup = (
	items: AdminNotificationItem[],
	group: 'all' | AdminNotificationGroup,
): AdminNotificationItem[] => {
	if (group === 'all') return items;
	return items.filter((item) => item.group === group);
};

export const formatRelativeTimeVi = (
	isoDate: string | null | undefined,
	nowMs: number = Date.now(),
): string => {
	if (!isoDate) return 'Đang chờ duyệt';
	const targetMs = new Date(isoDate).getTime();
	if (Number.isNaN(targetMs)) return 'Vừa xong';

	const diffSeconds = Math.max(0, Math.floor((nowMs - targetMs) / 1000));
	if (diffSeconds < 60) return 'Vừa xong';

	const diffMinutes = Math.floor(diffSeconds / 60);
	if (diffMinutes < 60) return `${diffMinutes} phút trước`;

	const diffHours = Math.floor(diffMinutes / 60);
	if (diffHours < 24) return `${diffHours} giờ trước`;

	const diffDays = Math.floor(diffHours / 24);
	if (diffDays < 30) return `${diffDays} ngày trước`;

	return new Date(targetMs).toLocaleDateString('vi-VN');
};
