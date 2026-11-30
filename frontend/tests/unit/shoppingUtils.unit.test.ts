import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
	calculateCartCount,
	calculateCartSubtotal,
	calculateCheckoutSubtotal,
	calculateCountdownTimeLeft,
	calculateFinalAmount,
	filterOrdersByTab,
	formatCountdownDigits,
	formatVndPrice,
	normalizeOrderImageUrl,
} from '../../src/utils/shoppingUtils.ts';

describe('shoppingUtils', () => {
	describe('formatVndPrice', () => {
		it('formats numeric prices into Vietnamese VND currency strings', () => {
			const formatted = formatVndPrice(125000);
			assert.ok(formatted.includes('125.000'));
			assert.ok(formatted.includes('₫'));
		});
	});

	describe('cart calculations', () => {
		const mixedItems = [
			{ price: 50000, quantity: 2, isDigital: false },
			{ price: 20000, quantity: 3, isDigital: true },
			{ price: 35000, quantity: 1, isDigital: false },
		];

		it('excludes digital items from cart subtotal and cart count', () => {
			assert.equal(calculateCartSubtotal(mixedItems), 135000);
			assert.equal(calculateCartCount(mixedItems), 3);
		});

		it('computes checkout subtotal preferring precomputed finalTotal and excluding digital items (FE-BUG-006 regression)', () => {
			const checkoutItems = [
				{ price: 50000, quantity: 2, finalTotal: 85000, isDigital: false },
				{ price: 30000, quantity: 1, isDigital: false },
				{ price: 40000, quantity: 2, finalTotal: 80000, isDigital: true },
			];
			assert.equal(calculateCheckoutSubtotal(checkoutItems), 115000);
		});

		it('calculates final amount after voucher discount and clamps at 0', () => {
			assert.equal(calculateFinalAmount(150000, 30000), 120000);
			assert.equal(calculateFinalAmount(50000, 100000), 0);
			assert.equal(calculateFinalAmount(0, 0), 0);
		});
	});

	describe('filterOrdersByTab', () => {
		const orders = [
			{ id: 1, status: 'PENDING' },
			{ id: 2, status: 'PAID' },
			{ id: 3, status: 'PROCESSING' },
			{ id: 4, status: 'SHIPPING' },
			{ id: 5, status: 'DELIVERED' },
			{ id: 6, status: 'COMPLETED' },
			{ id: 7, status: 'CANCELLED' },
		];

		it('maps order statuses to each OrdersPage tab accurately', () => {
			assert.equal(filterOrdersByTab(orders, 'ALL').length, 7);
			assert.deepEqual(
				filterOrdersByTab(orders, 'PENDING').map((o) => o.id),
				[1, 2, 3],
			);
			assert.deepEqual(
				filterOrdersByTab(orders, 'SHIPPING').map((o) => o.id),
				[4, 5],
			);
			assert.deepEqual(
				filterOrdersByTab(orders, 'COMPLETED').map((o) => o.id),
				[6],
			);
			assert.deepEqual(
				filterOrdersByTab(orders, 'CANCELLED').map((o) => o.id),
				[7],
			);
		});
	});

	describe('normalizeOrderImageUrl', () => {
		it('handles empty URLs, absolute HTTP(S) URLs, and relative paths', () => {
			assert.equal(
				normalizeOrderImageUrl('', 'http://localhost:3000'),
				'https://via.placeholder.com/150',
			);
			assert.equal(
				normalizeOrderImageUrl('https://cdn.example.com/a.webp', 'http://localhost:3000'),
				'https://cdn.example.com/a.webp',
			);
			assert.equal(
				normalizeOrderImageUrl('uploads/cover.webp', 'http://localhost:3000'),
				'http://localhost:3000/uploads/cover.webp',
			);
		});
	});

	describe('calculateCountdownTimeLeft', () => {
		it('calculates hours, minutes, and seconds for future targets', () => {
			const now = Date.parse('2026-05-20T10:00:00.000Z');
			const target = '2026-05-20T12:34:56.000Z';
			assert.deepEqual(calculateCountdownTimeLeft(target, now), {
				hours: 2,
				minutes: 34,
				seconds: 56,
				isExpired: false,
			});
		});

		it('returns zeroed expired state when target is in the past or invalid', () => {
			const now = Date.parse('2026-05-20T10:00:00.000Z');
			assert.deepEqual(calculateCountdownTimeLeft('2026-05-20T09:59:59.000Z', now), {
				hours: 0,
				minutes: 0,
				seconds: 0,
				isExpired: true,
			});
			assert.deepEqual(calculateCountdownTimeLeft('invalid-date', now), {
				hours: 0,
				minutes: 0,
				seconds: 0,
				isExpired: true,
			});
		});

		it('formats countdown digits without truncating values >= 100 (FE-BUG-007 regression)', () => {
			assert.deepEqual(formatCountdownDigits(0), ['0', '0']);
			assert.deepEqual(formatCountdownDigits(5), ['0', '5']);
			assert.deepEqual(formatCountdownDigits(42), ['4', '2']);
			assert.deepEqual(formatCountdownDigits(120), ['1', '2', '0']);
			assert.deepEqual(formatCountdownDigits(-3), ['0', '0']);
		});
	});
});
