import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
	calculateCartCount,
	calculateCartSubtotal,
	calculateCheckoutSubtotal,
	calculateCountdownTimeLeft,
	calculateFinalAmount,
	countOrdersByTab,
	DEFAULT_ORDER_FILTER_CRITERIA,
	filterAndSortOrders,
	filterOrdersByTab,
	formatCountdownDigits,
	formatVndPrice,
	hasActiveOrderFilters,
	normalizeOrderImageUrl,
	summarizeOrders,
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

		it('includes PAYMENT_FAILED orders in CANCELLED tab', () => {
			const withFailed = [...orders, { id: 8, status: 'PAYMENT_FAILED' }];
			assert.deepEqual(
				filterOrdersByTab(withFailed, 'CANCELLED').map((o) => o.id),
				[7, 8],
			);
		});
	});

	describe('order history filtering, sorting, counting, and summary', () => {
		const now = Date.parse('2026-12-01T12:00:00.000Z');
		const sampleOrders = [
			{
				id: 101,
				transactionCode: 'SV-101-ALPHA',
				createdAt: '2026-11-29T10:00:00.000Z',
				totalAmount: 85000,
				status: 'COMPLETED',
				paymentMethod: 'COD',
				items: [{ title: 'Thám Tử Lừng Danh Conan Tập 100', quantity: 1 }],
			},
			{
				id: 102,
				transactionCode: 'SV-102-BETA',
				createdAt: '2026-11-15T10:00:00.000Z',
				totalAmount: 240000,
				status: 'SHIPPING',
				paymentMethod: 'VNPAY',
				items: [{ title: 'One Piece Tập 105', quantity: 2 }],
			},
			{
				id: 103,
				transactionCode: 'SV-103-GAMMA',
				createdAt: '2026-09-20T10:00:00.000Z',
				totalAmount: 420000,
				status: 'PENDING',
				paymentMethod: 'VNPAY',
				items: [{ title: 'Chú Thuật Hồi Chiến Tập 24', quantity: 3 }],
			},
			{
				id: 104,
				transactionCode: null,
				createdAt: '2025-12-20T10:00:00.000Z',
				totalAmount: 650000,
				status: 'CANCELLED',
				paymentMethod: 'COD',
				items: [{ title: 'Dragon Ball Full Color', quantity: 4 }],
			},
			{
				id: 105,
				transactionCode: 'SV-105-FAIL',
				createdAt: '2026-11-30T10:00:00.000Z',
				totalAmount: 150000,
				status: 'PAYMENT_FAILED',
				paymentMethod: 'VNPAY',
				items: [{ title: 'Doraemon Truyện Ngắn', quantity: 1 }],
			},
		];

		it('searches by transaction code, order id, and Vietnamese diacritic-insensitive comic title', () => {
			assert.deepEqual(
				filterAndSortOrders(
					sampleOrders,
					{ ...DEFAULT_ORDER_FILTER_CRITERIA, searchQuery: 'beta' },
					now,
				).map((o) => o.id),
				[102],
			);

			assert.deepEqual(
				filterAndSortOrders(
					sampleOrders,
					{ ...DEFAULT_ORDER_FILTER_CRITERIA, searchQuery: '#104' },
					now,
				).map((o) => o.id),
				[104],
			);

			assert.deepEqual(
				filterAndSortOrders(
					sampleOrders,
					{ ...DEFAULT_ORDER_FILTER_CRITERIA, searchQuery: 'tham tu lung danh' },
					now,
				).map((o) => o.id),
				[101],
			);
		});

		it('filters by payment method, date range, and price range', () => {
			assert.deepEqual(
				filterAndSortOrders(
					sampleOrders,
					{ ...DEFAULT_ORDER_FILTER_CRITERIA, paymentMethod: 'COD' },
					now,
				).map((o) => o.id),
				[101, 104],
			);

			assert.deepEqual(
				filterAndSortOrders(
					sampleOrders,
					{ ...DEFAULT_ORDER_FILTER_CRITERIA, dateRange: '7D' },
					now,
				).map((o) => o.id),
				[105, 101],
			);

			assert.deepEqual(
				filterAndSortOrders(
					sampleOrders,
					{ ...DEFAULT_ORDER_FILTER_CRITERIA, dateRange: 'THIS_YEAR' },
					now,
				).map((o) => o.id),
				[105, 101, 102, 103],
			);

			assert.deepEqual(
				filterAndSortOrders(
					sampleOrders,
					{ ...DEFAULT_ORDER_FILTER_CRITERIA, priceRange: 'UNDER_100K' },
					now,
				).map((o) => o.id),
				[101],
			);

			assert.deepEqual(
				filterAndSortOrders(
					sampleOrders,
					{ ...DEFAULT_ORDER_FILTER_CRITERIA, priceRange: '100K_TO_300K' },
					now,
				).map((o) => o.id),
				[105, 102],
			);

			assert.deepEqual(
				filterAndSortOrders(
					sampleOrders,
					{ ...DEFAULT_ORDER_FILTER_CRITERIA, priceRange: '300K_TO_500K' },
					now,
				).map((o) => o.id),
				[103],
			);

			assert.deepEqual(
				filterAndSortOrders(
					sampleOrders,
					{ ...DEFAULT_ORDER_FILTER_CRITERIA, priceRange: 'OVER_500K' },
					now,
				).map((o) => o.id),
				[104],
			);
		});

		it('sorts orders by newest, oldest, amount desc, and amount asc without mutating input', () => {
			const originalIds = sampleOrders.map((o) => o.id);

			assert.deepEqual(
				filterAndSortOrders(
					sampleOrders,
					{ ...DEFAULT_ORDER_FILTER_CRITERIA, sortBy: 'NEWEST' },
					now,
				).map((o) => o.id),
				[105, 101, 102, 103, 104],
			);

			assert.deepEqual(
				filterAndSortOrders(
					sampleOrders,
					{ ...DEFAULT_ORDER_FILTER_CRITERIA, sortBy: 'OLDEST' },
					now,
				).map((o) => o.id),
				[104, 103, 102, 101, 105],
			);

			assert.deepEqual(
				filterAndSortOrders(
					sampleOrders,
					{ ...DEFAULT_ORDER_FILTER_CRITERIA, sortBy: 'AMOUNT_DESC' },
					now,
				).map((o) => o.id),
				[104, 103, 102, 105, 101],
			);

			assert.deepEqual(
				filterAndSortOrders(
					sampleOrders,
					{ ...DEFAULT_ORDER_FILTER_CRITERIA, sortBy: 'AMOUNT_ASC' },
					now,
				).map((o) => o.id),
				[101, 105, 102, 103, 104],
			);

			assert.deepEqual(
				sampleOrders.map((o) => o.id),
				originalIds,
			);
		});

		it('counts orders by tab and summarizes active/completed/totalSpent excluding cancelled & failed orders', () => {
			assert.deepEqual(countOrdersByTab(sampleOrders), {
				ALL: 5,
				PENDING: 1,
				SHIPPING: 1,
				COMPLETED: 1,
				CANCELLED: 2,
			});

			assert.deepEqual(summarizeOrders(sampleOrders), {
				totalOrders: 5,
				activeOrders: 2,
				completedOrders: 1,
				totalSpent: 745000,
			});
		});

		it('detects whether any filter criteria differs from defaults', () => {
			assert.equal(hasActiveOrderFilters(DEFAULT_ORDER_FILTER_CRITERIA), false);
			assert.equal(
				hasActiveOrderFilters({ ...DEFAULT_ORDER_FILTER_CRITERIA, searchQuery: '  ' }),
				false,
			);
			assert.equal(
				hasActiveOrderFilters({ ...DEFAULT_ORDER_FILTER_CRITERIA, paymentMethod: 'VNPAY' }),
				true,
			);
			assert.equal(
				hasActiveOrderFilters({ ...DEFAULT_ORDER_FILTER_CRITERIA, tab: 'COMPLETED' }),
				true,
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
