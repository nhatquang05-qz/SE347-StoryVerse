export interface CartCalculableItem {
	price: number;
	quantity: number;
	isDigital?: boolean;
	finalTotal?: number;
}

export interface OrderFilterable {
	status: string;
}

export interface OrderHistoryItemLike {
	title?: string;
	quantity?: number;
}

export interface OrderHistoryFilterable extends OrderFilterable {
	id: number;
	transactionCode?: string | null;
	createdAt: string;
	totalAmount: number | string;
	paymentMethod?: string | null;
	items?: OrderHistoryItemLike[];
}

export type OrderTabType = 'ALL' | 'PENDING' | 'SHIPPING' | 'COMPLETED' | 'CANCELLED';
export type OrderPaymentFilter = 'ALL' | 'COD' | 'VNPAY';
export type OrderDateRangeFilter = 'ALL' | '7D' | '30D' | '90D' | 'THIS_YEAR';
export type OrderPriceRangeFilter =
	| 'ALL'
	| 'UNDER_100K'
	| '100K_TO_300K'
	| '300K_TO_500K'
	| 'OVER_500K';
export type OrderSortOption = 'NEWEST' | 'OLDEST' | 'AMOUNT_DESC' | 'AMOUNT_ASC';

export interface OrderFilterCriteria {
	tab: OrderTabType;
	searchQuery: string;
	paymentMethod: OrderPaymentFilter;
	dateRange: OrderDateRangeFilter;
	priceRange: OrderPriceRangeFilter;
	sortBy: OrderSortOption;
}

export interface OrderHistorySummary {
	totalOrders: number;
	activeOrders: number;
	completedOrders: number;
	totalSpent: number;
}

export const DEFAULT_ORDER_FILTER_CRITERIA: OrderFilterCriteria = {
	tab: 'ALL',
	searchQuery: '',
	paymentMethod: 'ALL',
	dateRange: 'ALL',
	priceRange: 'ALL',
	sortBy: 'NEWEST',
};

export interface CountdownTimeLeft {
	hours: number;
	minutes: number;
	seconds: number;
	isExpired: boolean;
}

export const formatVndPrice = (price: number): string =>
	new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

export const calculateCartSubtotal = (items: CartCalculableItem[]): number =>
	items
		.filter((item) => !item.isDigital)
		.reduce((total, item) => total + Number(item.price) * item.quantity, 0);

export const calculateCartCount = (items: CartCalculableItem[]): number =>
	items.filter((item) => !item.isDigital).reduce((count, item) => count + item.quantity, 0);

export const calculateCheckoutSubtotal = (items: CartCalculableItem[]): number =>
	items
		.filter((item) => !item.isDigital)
		.reduce((sum, item) => {
			const itemTotal =
				typeof item.finalTotal === 'number' ? item.finalTotal : item.price * item.quantity;
			return sum + itemTotal;
		}, 0);

export const calculateFinalAmount = (subtotal: number, discount: number): number =>
	Math.max(0, subtotal - discount);

export const filterOrdersByTab = <T extends OrderFilterable>(
	orders: T[],
	activeTab: OrderTabType,
): T[] => {
	if (activeTab === 'ALL') return orders;
	if (activeTab === 'PENDING') {
		return orders.filter((o) => ['PENDING', 'PAID', 'PROCESSING'].includes(o.status));
	}
	if (activeTab === 'SHIPPING') {
		return orders.filter((o) => ['SHIPPING', 'DELIVERED'].includes(o.status));
	}
	if (activeTab === 'CANCELLED') {
		return orders.filter((o) => ['CANCELLED', 'PAYMENT_FAILED'].includes(o.status));
	}
	return orders.filter((o) => o.status === activeTab);
};

const normalizeSearchText = (value: string): string =>
	value
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[đĐ]/g, 'd')
		.toLowerCase()
		.trim();

const matchesDateRange = (
	createdAt: string,
	dateRange: OrderDateRangeFilter,
	nowMs: number,
): boolean => {
	if (dateRange === 'ALL') return true;
	const createdMs = Date.parse(createdAt);
	if (!Number.isFinite(createdMs)) return false;

	const dayMs = 24 * 60 * 60 * 1000;
	if (dateRange === '7D') return nowMs - createdMs <= 7 * dayMs && createdMs <= nowMs + dayMs;
	if (dateRange === '30D') return nowMs - createdMs <= 30 * dayMs && createdMs <= nowMs + dayMs;
	if (dateRange === '90D') return nowMs - createdMs <= 90 * dayMs && createdMs <= nowMs + dayMs;
	if (dateRange === 'THIS_YEAR') {
		return new Date(createdMs).getFullYear() === new Date(nowMs).getFullYear();
	}
	return true;
};

const matchesPriceRange = (totalAmount: number, priceRange: OrderPriceRangeFilter): boolean => {
	if (priceRange === 'ALL') return true;
	if (!Number.isFinite(totalAmount)) return false;

	if (priceRange === 'UNDER_100K') return totalAmount < 100_000;
	if (priceRange === '100K_TO_300K') return totalAmount >= 100_000 && totalAmount <= 300_000;
	if (priceRange === '300K_TO_500K') return totalAmount > 300_000 && totalAmount <= 500_000;
	if (priceRange === 'OVER_500K') return totalAmount > 500_000;
	return true;
};

export const filterAndSortOrders = <T extends OrderHistoryFilterable>(
	orders: T[],
	criteria: OrderFilterCriteria,
	nowMs: number = Date.now(),
): T[] => {
	const tabFiltered = filterOrdersByTab(orders, criteria.tab);
	const normalizedQuery = normalizeSearchText(criteria.searchQuery);

	const filtered = tabFiltered.filter((order) => {
		if (criteria.paymentMethod !== 'ALL') {
			const method = (order.paymentMethod || '').toUpperCase();
			if (method !== criteria.paymentMethod) return false;
		}

		if (!matchesDateRange(order.createdAt, criteria.dateRange, nowMs)) {
			return false;
		}

		const amount = Number(order.totalAmount);
		if (!matchesPriceRange(amount, criteria.priceRange)) {
			return false;
		}

		if (normalizedQuery) {
			const codeMatch = order.transactionCode
				? normalizeSearchText(order.transactionCode).includes(normalizedQuery)
				: false;
			const idMatch =
				normalizeSearchText(`#${order.id}`).includes(normalizedQuery) ||
				String(order.id).includes(normalizedQuery);
			const itemMatch = Array.isArray(order.items)
				? order.items.some((item) =>
						item.title ? normalizeSearchText(item.title).includes(normalizedQuery) : false,
					)
				: false;

			if (!codeMatch && !idMatch && !itemMatch) return false;
		}

		return true;
	});

	return [...filtered].sort((a, b) => {
		const timeA = Date.parse(a.createdAt) || 0;
		const timeB = Date.parse(b.createdAt) || 0;
		const amountA = Number(a.totalAmount) || 0;
		const amountB = Number(b.totalAmount) || 0;

		switch (criteria.sortBy) {
			case 'OLDEST':
				return timeA - timeB || a.id - b.id;
			case 'AMOUNT_DESC':
				return amountB - amountA || timeB - timeA;
			case 'AMOUNT_ASC':
				return amountA - amountB || timeB - timeA;
			case 'NEWEST':
			default:
				return timeB - timeA || b.id - a.id;
		}
	});
};

export const countOrdersByTab = <T extends OrderFilterable>(
	orders: T[],
): Record<OrderTabType, number> => ({
	ALL: orders.length,
	PENDING: filterOrdersByTab(orders, 'PENDING').length,
	SHIPPING: filterOrdersByTab(orders, 'SHIPPING').length,
	COMPLETED: filterOrdersByTab(orders, 'COMPLETED').length,
	CANCELLED: filterOrdersByTab(orders, 'CANCELLED').length,
});

export const summarizeOrders = <T extends OrderHistoryFilterable>(
	orders: T[],
): OrderHistorySummary => {
	let activeOrders = 0;
	let completedOrders = 0;
	let totalSpent = 0;

	for (const order of orders) {
		if (['PENDING', 'PAID', 'PROCESSING', 'SHIPPING', 'DELIVERED'].includes(order.status)) {
			activeOrders += 1;
		}
		if (order.status === 'COMPLETED') {
			completedOrders += 1;
		}
		if (!['CANCELLED', 'PAYMENT_FAILED'].includes(order.status)) {
			const amount = Number(order.totalAmount);
			if (Number.isFinite(amount) && amount > 0) {
				totalSpent += amount;
			}
		}
	}

	return {
		totalOrders: orders.length,
		activeOrders,
		completedOrders,
		totalSpent,
	};
};

export const hasActiveOrderFilters = (criteria: OrderFilterCriteria): boolean =>
	criteria.tab !== DEFAULT_ORDER_FILTER_CRITERIA.tab ||
	criteria.searchQuery.trim() !== '' ||
	criteria.paymentMethod !== DEFAULT_ORDER_FILTER_CRITERIA.paymentMethod ||
	criteria.dateRange !== DEFAULT_ORDER_FILTER_CRITERIA.dateRange ||
	criteria.priceRange !== DEFAULT_ORDER_FILTER_CRITERIA.priceRange ||
	criteria.sortBy !== DEFAULT_ORDER_FILTER_CRITERIA.sortBy;

export const normalizeOrderImageUrl = (url: string, serverUrl: string): string => {
	if (!url) return 'https://via.placeholder.com/150';
	if (url.startsWith('http')) return url;
	return `${serverUrl}/${url}`;
};

export const calculateCountdownTimeLeft = (
	targetDate: string,
	nowMs: number = Date.now(),
): CountdownTimeLeft => {
	const target = new Date(targetDate).getTime();
	const difference = target - nowMs;

	if (difference > 0) {
		return {
			hours: Math.floor(difference / (1000 * 60 * 60)),
			minutes: Math.floor((difference / 1000 / 60) % 60),
			seconds: Math.floor((difference / 1000) % 60),
			isExpired: false,
		};
	}

	return { hours: 0, minutes: 0, seconds: 0, isExpired: true };
};

export const formatCountdownDigits = (value: number): string[] => {
	const safe = Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
	return String(safe).padStart(2, '0').split('');
};
