import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
	filterNotificationItemsByGroup,
	formatBadgeCount,
	formatRelativeTimeVi,
	getCategoryLabel,
	getSidebarGroupCount,
	getSidebarViewCount,
} from '../../src/utils/adminNotificationUtils.ts';
import type { AdminNotificationItem } from '../../src/types/adminNotificationTypes.ts';

describe('adminNotificationUtils', () => {
	describe('formatBadgeCount', () => {
		it('returns empty string for zero, negative, null, undefined, and NaN', () => {
			assert.equal(formatBadgeCount(0), '');
			assert.equal(formatBadgeCount(-5), '');
			assert.equal(formatBadgeCount(null), '');
			assert.equal(formatBadgeCount(undefined), '');
			assert.equal(formatBadgeCount(Number.NaN), '');
		});

		it('formats positive counts up to 99 and caps above 99 as 99+', () => {
			assert.equal(formatBadgeCount(1), '1');
			assert.equal(formatBadgeCount(42), '42');
			assert.equal(formatBadgeCount(99), '99');
			assert.equal(formatBadgeCount(100), '99+');
			assert.equal(formatBadgeCount(512), '99+');
		});
	});

	describe('getSidebarGroupCount and getSidebarViewCount', () => {
		const counts = {
			contact: 3,
			complaints: 4,
			avatars: 2,
			reports: 5,
			orders: 6,
		};

		it('sums support and moderation child counts accurately', () => {
			assert.equal(getSidebarGroupCount('support', counts), 7);
			assert.equal(getSidebarGroupCount('moderation', counts), 7);
			assert.equal(getSidebarGroupCount('orders', counts), 6);
			assert.equal(getSidebarGroupCount('inventory', counts), 0);
			assert.equal(getSidebarGroupCount('marketing', counts), 0);
		});

		it('returns individual view counts and clamps negative values to 0', () => {
			assert.equal(getSidebarViewCount('contact', counts), 3);
			assert.equal(getSidebarViewCount('complaints', counts), 4);
			assert.equal(getSidebarViewCount('avatars', counts), 2);
			assert.equal(getSidebarViewCount('reports', counts), 5);
			assert.equal(getSidebarViewCount('dashboard', counts), 0);
			assert.equal(getSidebarViewCount('contact', { contact: -2 }), 0);
			assert.equal(getSidebarGroupCount('support', null), 0);
		});
	});

	describe('filterNotificationItemsByGroup', () => {
		const items: AdminNotificationItem[] = [
			{
				id: 'contact-1',
				category: 'contact',
				group: 'support',
				title: 'Góp ý mới',
				description: 'Nội dung',
				createdAt: '2026-12-01T10:00:00.000Z',
			},
			{
				id: 'report-2',
				category: 'reports',
				group: 'moderation',
				title: 'Báo cáo bài viết',
				description: 'Spam',
				createdAt: '2026-12-01T11:00:00.000Z',
			},
		];

		it('returns all items when group is all and filters by group otherwise', () => {
			assert.equal(filterNotificationItemsByGroup(items, 'all').length, 2);
			assert.deepEqual(
				filterNotificationItemsByGroup(items, 'support').map((i) => i.id),
				['contact-1'],
			);
			assert.deepEqual(
				filterNotificationItemsByGroup(items, 'moderation').map((i) => i.id),
				['report-2'],
			);
			assert.equal(filterNotificationItemsByGroup(items, 'orders').length, 0);
		});
	});

	describe('getCategoryLabel and formatRelativeTimeVi', () => {
		it('returns Vietnamese labels for every category', () => {
			assert.equal(getCategoryLabel('contact'), 'Hộp thư góp ý');
			assert.equal(getCategoryLabel('complaints'), 'Khiếu nại');
			assert.equal(getCategoryLabel('avatars'), 'Duyệt Avatar');
			assert.equal(getCategoryLabel('reports'), 'Báo cáo vi phạm');
			assert.equal(getCategoryLabel('orders'), 'Đơn hàng');
		});

		it('formats relative time in Vietnamese', () => {
			const now = Date.parse('2026-12-02T12:00:00.000Z');
			assert.equal(formatRelativeTimeVi(null, now), 'Đang chờ duyệt');
			assert.equal(formatRelativeTimeVi('2026-12-02T11:59:30.000Z', now), 'Vừa xong');
			assert.equal(formatRelativeTimeVi('2026-12-02T11:45:00.000Z', now), '15 phút trước');
			assert.equal(formatRelativeTimeVi('2026-12-02T09:00:00.000Z', now), '3 giờ trước');
			assert.equal(formatRelativeTimeVi('2026-11-30T12:00:00.000Z', now), '2 ngày trước');
		});
	});
});
