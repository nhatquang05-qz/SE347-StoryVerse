export interface CartCalculableItem {
	price: number;
	quantity: number;
	isDigital?: boolean;
	finalTotal?: number;
}

export interface OrderFilterable {
	status: string;
}

export type OrderTabType = 'ALL' | 'PENDING' | 'SHIPPING' | 'COMPLETED' | 'CANCELLED';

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
	return orders.filter((o) => o.status === activeTab);
};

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
