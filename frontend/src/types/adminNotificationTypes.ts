export type AdminNotificationCategory =
	| 'contact'
	| 'complaints'
	| 'avatars'
	| 'reports'
	| 'orders';

export type AdminNotificationGroup = 'support' | 'moderation' | 'orders';

export interface AdminNotificationCounts {
	contact: number;
	complaints: number;
	avatars: number;
	reports: number;
	orders: number;
	support: number;
	moderation: number;
}

export interface AdminNotificationItem {
	id: string;
	category: AdminNotificationCategory;
	group: AdminNotificationGroup;
	title: string;
	description: string;
	createdAt: string | null;
}

export interface AdminNotificationSummary {
	counts: AdminNotificationCounts;
	totalCount: number;
	items: AdminNotificationItem[];
	updatedAt: string;
}
