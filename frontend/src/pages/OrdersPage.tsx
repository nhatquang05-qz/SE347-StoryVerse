import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
	AlertCircle,
	ArrowUpDown,
	Banknote,
	Calendar,
	Check,
	CheckCircle2,
	ChevronRight,
	Clock,
	Copy,
	CreditCard,
	Filter,
	Package,
	PackageCheck,
	RefreshCw,
	RotateCcw,
	Search,
	ShoppingBag,
	SlidersHorizontal,
	Truck,
	Wallet,
	X,
	XCircle,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { getApiBaseUrl, getApiOrigin } from '../utils/apiConfig';
import {
	countOrdersByTab,
	DEFAULT_ORDER_FILTER_CRITERIA,
	filterAndSortOrders,
	formatVndPrice,
	hasActiveOrderFilters,
	normalizeOrderImageUrl,
	summarizeOrders,
	type OrderDateRangeFilter,
	type OrderFilterCriteria,
	type OrderPaymentFilter,
	type OrderPriceRangeFilter,
	type OrderSortOption,
	type OrderTabType,
} from '../utils/shoppingUtils';
import '../assets/styles/OrdersPage.css';

const API_URL = getApiBaseUrl();
const SERVER_URL = getApiOrigin(API_URL);
const EASE_STANDARD: [number, number, number, number] = [0.22, 1, 0.36, 1];
const FALLBACK_COVER_DATA_URI =
	'data:image/svg+xml;utf8,' +
	encodeURIComponent(
		'<svg xmlns="http://www.w3.org/2000/svg" width="80" height="120" viewBox="0 0 80 120"><rect width="80" height="120" fill="#e2e8f0"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#64748b" font-family="sans-serif" font-size="11">No Cover</text></svg>',
	);

interface OrderItem {
	id: number;
	comicId: number;
	title: string;
	coverImageUrl: string;
	quantity: number;
	price: number;
}

interface Order {
	id: number;
	transactionCode?: string | null;
	createdAt: string;
	totalAmount: number | string;
	status: string;
	paymentMethod?: string | null;
	items: OrderItem[];
}

interface StatusMeta {
	label: string;
	className: string;
	icon: React.ReactNode;
}

const TAB_ITEMS: Array<{ key: OrderTabType; label: string }> = [
	{ key: 'ALL', label: 'Tất cả' },
	{ key: 'PENDING', label: 'Chờ xử lý' },
	{ key: 'SHIPPING', label: 'Vận chuyển' },
	{ key: 'COMPLETED', label: 'Hoàn thành' },
	{ key: 'CANCELLED', label: 'Đã hủy' },
];

const DATE_RANGE_LABELS: Record<OrderDateRangeFilter, string> = {
	ALL: 'Tất cả thời gian',
	'7D': '7 ngày qua',
	'30D': '30 ngày qua',
	'90D': '3 tháng qua',
	THIS_YEAR: 'Trong năm nay',
};

const PAYMENT_METHOD_LABELS: Record<OrderPaymentFilter, string> = {
	ALL: 'Tất cả thanh toán',
	VNPAY: 'VNPay',
	COD: 'Thanh toán khi nhận hàng (COD)',
};

const PRICE_RANGE_LABELS: Record<OrderPriceRangeFilter, string> = {
	ALL: 'Mọi mức giá',
	UNDER_100K: 'Dưới 100.000₫',
	'100K_TO_300K': '100.000₫ – 300.000₫',
	'300K_TO_500K': '300.000₫ – 500.000₫',
	OVER_500K: 'Trên 500.000₫',
};

const SORT_LABELS: Record<OrderSortOption, string> = {
	NEWEST: 'Mới nhất trước',
	OLDEST: 'Cũ nhất trước',
	AMOUNT_DESC: 'Tổng tiền: Cao → Thấp',
	AMOUNT_ASC: 'Tổng tiền: Thấp → Cao',
};

const getStatusMeta = (status: string): StatusMeta => {
	switch (status) {
		case 'PENDING':
			return {
				label: 'Chờ thanh toán',
				className: 'pending',
				icon: <Clock size={14} />,
			};
		case 'PAID':
			return {
				label: 'Đã thanh toán',
				className: 'processing',
				icon: <CheckCircle2 size={14} />,
			};
		case 'PROCESSING':
			return {
				label: 'Đang chuẩn bị hàng',
				className: 'processing',
				icon: <Package size={14} />,
			};
		case 'SHIPPING':
			return {
				label: 'Đang giao hàng',
				className: 'shipping',
				icon: <Truck size={14} />,
			};
		case 'DELIVERED':
			return {
				label: 'Đã giao đến nơi',
				className: 'delivered',
				icon: <PackageCheck size={14} />,
			};
		case 'COMPLETED':
			return {
				label: 'Hoàn thành',
				className: 'completed',
				icon: <CheckCircle2 size={14} />,
			};
		case 'PAYMENT_FAILED':
			return {
				label: 'Thanh toán thất bại',
				className: 'cancelled',
				icon: <XCircle size={14} />,
			};
		case 'CANCELLED':
			return {
				label: 'Đã hủy',
				className: 'cancelled',
				icon: <XCircle size={14} />,
			};
		default:
			return {
				label: status,
				className: 'pending',
				icon: <AlertCircle size={14} />,
			};
	}
};

const formatDate = (dateString: string): string => {
	const parsed = new Date(dateString);
	if (Number.isNaN(parsed.getTime())) return '—';
	return parsed.toLocaleDateString('vi-VN', {
		day: '2-digit',
		month: '2-digit',
		year: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
	});
};

const OrdersPage: React.FC = () => {
	const { token, loading: authLoading } = useAuth();
	const { showToast } = useToast();

	const [orders, setOrders] = useState<Order[]>([]);
	const [loading, setLoading] = useState(true);
	const [fetchError, setFetchError] = useState<string | null>(null);
	const [filters, setFilters] = useState<OrderFilterCriteria>(DEFAULT_ORDER_FILTER_CRITERIA);
	const [showMobileFilters, setShowMobileFilters] = useState(false);
	const [copiedOrderId, setCopiedOrderId] = useState<number | null>(null);
	const [confirmOrder, setConfirmOrder] = useState<Order | null>(null);
	const [submittingReceive, setSubmittingReceive] = useState(false);

	const fetchOrders = useCallback(async () => {
		if (!token) {
			setOrders([]);
			setFetchError(null);
			setLoading(false);
			return;
		}
		setLoading(true);
		setFetchError(null);
		try {
			const response = await fetch(`${API_URL}/orders/my-orders`, {
				headers: { Authorization: `Bearer ${token}` },
			});

			if (!response.ok) {
				throw new Error('Không thể tải danh sách đơn hàng.');
			}

			const data: unknown = await response.json();
			setOrders(Array.isArray(data) ? (data as Order[]) : []);
		} catch (error) {
			console.error('Lỗi tải đơn hàng:', error);
			setFetchError('Không thể tải lịch sử mua hàng. Vui lòng thử lại.');
		} finally {
			setLoading(false);
		}
	}, [token]);

	useEffect(() => {
		if (!authLoading) {
			fetchOrders();
		}
	}, [authLoading, fetchOrders]);

	useEffect(() => {
		if (!confirmOrder) return;
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape' && !submittingReceive) {
				setConfirmOrder(null);
			}
		};
		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [confirmOrder, submittingReceive]);

	const tabCounts = useMemo(() => countOrdersByTab(orders), [orders]);
	const summary = useMemo(() => summarizeOrders(orders), [orders]);
	const filteredOrders = useMemo(() => filterAndSortOrders(orders, filters), [orders, filters]);
	const isFiltered = useMemo(() => hasActiveOrderFilters(filters), [filters]);

	const updateFilter = <K extends keyof OrderFilterCriteria>(
		key: K,
		value: OrderFilterCriteria[K],
	) => {
		setFilters((prev) => ({ ...prev, [key]: value }));
	};

	const resetFilters = () => {
		setFilters(DEFAULT_ORDER_FILTER_CRITERIA);
	};

	const handleCopyCode = async (order: Order) => {
		const code = order.transactionCode || `#${order.id}`;
		try {
			await navigator.clipboard.writeText(code);
			setCopiedOrderId(order.id);
			showToast(`Đã sao chép mã đơn ${code}`, 'success');
			window.setTimeout(() => {
				setCopiedOrderId((current) => (current === order.id ? null : current));
			}, 1800);
		} catch {
			showToast('Không thể sao chép mã đơn hàng.', 'error');
		}
	};

	const handleConfirmReceiveOrder = async () => {
		if (!confirmOrder || !token) return;
		setSubmittingReceive(true);
		try {
			const response = await fetch(`${API_URL}/orders/${confirmOrder.id}/status`, {
				method: 'PUT',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify({ status: 'COMPLETED' }),
			});

			if (response.ok) {
				showToast('Xác nhận đã nhận hàng thành công!', 'success');
				setConfirmOrder(null);
				await fetchOrders();
			} else {
				showToast('Không thể cập nhật trạng thái đơn hàng.', 'error');
			}
		} catch {
			showToast('Lỗi kết nối tới máy chủ.', 'error');
		} finally {
			setSubmittingReceive(false);
		}
	};

	const activeFilterChips = useMemo(() => {
		const chips: Array<{ key: string; label: string; onRemove: () => void }> = [];
		if (filters.searchQuery.trim()) {
			chips.push({
				key: 'search',
				label: `Từ khóa: "${filters.searchQuery.trim()}"`,
				onRemove: () => updateFilter('searchQuery', ''),
			});
		}
		if (filters.dateRange !== 'ALL') {
			chips.push({
				key: 'date',
				label: DATE_RANGE_LABELS[filters.dateRange],
				onRemove: () => updateFilter('dateRange', 'ALL'),
			});
		}
		if (filters.paymentMethod !== 'ALL') {
			chips.push({
				key: 'payment',
				label: filters.paymentMethod === 'VNPAY' ? 'VNPay' : 'COD',
				onRemove: () => updateFilter('paymentMethod', 'ALL'),
			});
		}
		if (filters.priceRange !== 'ALL') {
			chips.push({
				key: 'price',
				label: PRICE_RANGE_LABELS[filters.priceRange],
				onRemove: () => updateFilter('priceRange', 'ALL'),
			});
		}
		if (filters.sortBy !== 'NEWEST') {
			chips.push({
				key: 'sort',
				label: SORT_LABELS[filters.sortBy],
				onRemove: () => updateFilter('sortBy', 'NEWEST'),
			});
		}
		return chips;
	}, [filters]);

	if (!authLoading && !token) {
		return (
			<div className="orders-page">
				<div className="orders-page-inner">
					<div className="orders-state-card">
						<div className="orders-state-icon">
							<ShoppingBag size={32} />
						</div>
						<h2>Đăng nhập để xem lịch sử mua hàng</h2>
						<p>
							Theo dõi tiến độ giao hàng, xem chi tiết hóa đơn và quản lý các đơn
							truyện bạn đã đặt.
						</p>
						<Link to="/login" className="orders-primary-btn">
							Đăng nhập ngay
							<ChevronRight size={18} />
						</Link>
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className="orders-page">
			<div className="orders-page-inner">
				{/* Header & Summary */}
				<motion.header
					className="orders-hero"
					initial={{ opacity: 0, y: 12 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.35, ease: EASE_STANDARD }}
				>
					<div className="orders-hero-top">
						<div className="orders-hero-title-group">
							<span className="orders-hero-kicker">
								<ShoppingBag size={14} />
								Quản lý đơn hàng
							</span>
							<h1 className="orders-hero-title">Lịch sử mua hàng</h1>
							<p className="orders-hero-subtitle">
								Tra cứu, lọc và theo dõi toàn bộ đơn truyện giấy của bạn tại
								StoryVerse.
							</p>
						</div>

						<Link to="/physical-comics" className="orders-hero-shop-btn">
							<ShoppingBag size={16} />
							Tiếp tục mua sắm
						</Link>
					</div>

					<div className="orders-stats-grid">
						<div className="orders-stat-card">
							<div className="orders-stat-icon orders-stat-icon--total">
								<Package size={18} />
							</div>
							<div className="orders-stat-content">
								<span className="orders-stat-label">Tổng đơn hàng</span>
								<strong className="orders-stat-value">{summary.totalOrders}</strong>
							</div>
						</div>

						<div className="orders-stat-card">
							<div className="orders-stat-icon orders-stat-icon--active">
								<Truck size={18} />
							</div>
							<div className="orders-stat-content">
								<span className="orders-stat-label">Đang xử lý / giao</span>
								<strong className="orders-stat-value">{summary.activeOrders}</strong>
							</div>
						</div>

						<div className="orders-stat-card">
							<div className="orders-stat-icon orders-stat-icon--completed">
								<CheckCircle2 size={18} />
							</div>
							<div className="orders-stat-content">
								<span className="orders-stat-label">Đã hoàn thành</span>
								<strong className="orders-stat-value">
									{summary.completedOrders}
								</strong>
							</div>
						</div>

						<div className="orders-stat-card">
							<div className="orders-stat-icon orders-stat-icon--spent">
								<Wallet size={18} />
							</div>
							<div className="orders-stat-content">
								<span className="orders-stat-label">Tổng chi tiêu</span>
								<strong className="orders-stat-value orders-stat-value--price">
									{formatVndPrice(summary.totalSpent)}
								</strong>
							</div>
						</div>
					</div>
				</motion.header>

				{/* Status Tabs */}
				<nav className="orders-tabs-bar" aria-label="Lọc theo trạng thái đơn hàng">
					{TAB_ITEMS.map((tab) => {
						const isActive = filters.tab === tab.key;
						const count = tabCounts[tab.key];
						return (
							<button
								key={tab.key}
								type="button"
								className={`orders-tab-pill ${isActive ? 'is-active' : ''}`}
								onClick={() => updateFilter('tab', tab.key)}
							>
								<span>{tab.label}</span>
								<span className="orders-tab-count">{count}</span>
							</button>
						);
					})}
				</nav>

				{/* Search & Filter Toolbar */}
				<section className="orders-filter-panel" aria-label="Bộ lọc đơn hàng">
					<div className="orders-filter-primary-row">
						<div className="orders-search-box">
							<Search size={18} className="orders-search-icon" />
							<input
								type="text"
								value={filters.searchQuery}
								onChange={(e) => updateFilter('searchQuery', e.target.value)}
								placeholder="Tìm theo mã đơn hàng (VD: SV...) hoặc tên truyện..."
								className="orders-search-input"
								aria-label="Tìm kiếm đơn hàng"
							/>
							{filters.searchQuery && (
								<button
									type="button"
									className="orders-search-clear"
									onClick={() => updateFilter('searchQuery', '')}
									aria-label="Xóa từ khóa tìm kiếm"
								>
									<X size={15} />
								</button>
							)}
						</div>

						<button
							type="button"
							className={`orders-mobile-filter-toggle ${showMobileFilters ? 'is-open' : ''}`}
							onClick={() => setShowMobileFilters((prev) => !prev)}
						>
							<SlidersHorizontal size={16} />
							<span>Bộ lọc</span>
							{activeFilterChips.length > 0 && (
								<span className="orders-filter-badge">
									{activeFilterChips.length}
								</span>
							)}
						</button>
					</div>

					<div
						className={`orders-filter-controls ${showMobileFilters ? 'is-mobile-open' : ''}`}
					>
						<label className="orders-filter-field">
							<span className="orders-filter-label">
								<Calendar size={13} />
								Thời gian
							</span>
							<select
								value={filters.dateRange}
								onChange={(e) =>
									updateFilter(
										'dateRange',
										e.target.value as OrderDateRangeFilter,
									)
								}
								className="orders-filter-select"
							>
								{Object.entries(DATE_RANGE_LABELS).map(([value, label]) => (
									<option key={value} value={value}>
										{label}
									</option>
								))}
							</select>
						</label>

						<label className="orders-filter-field">
							<span className="orders-filter-label">
								<CreditCard size={13} />
								Thanh toán
							</span>
							<select
								value={filters.paymentMethod}
								onChange={(e) =>
									updateFilter(
										'paymentMethod',
										e.target.value as OrderPaymentFilter,
									)
								}
								className="orders-filter-select"
							>
								{Object.entries(PAYMENT_METHOD_LABELS).map(([value, label]) => (
									<option key={value} value={value}>
										{label}
									</option>
								))}
							</select>
						</label>

						<label className="orders-filter-field">
							<span className="orders-filter-label">
								<Filter size={13} />
								Mức giá
							</span>
							<select
								value={filters.priceRange}
								onChange={(e) =>
									updateFilter(
										'priceRange',
										e.target.value as OrderPriceRangeFilter,
									)
								}
								className="orders-filter-select"
							>
								{Object.entries(PRICE_RANGE_LABELS).map(([value, label]) => (
									<option key={value} value={value}>
										{label}
									</option>
								))}
							</select>
						</label>

						<label className="orders-filter-field">
							<span className="orders-filter-label">
								<ArrowUpDown size={13} />
								Sắp xếp
							</span>
							<select
								value={filters.sortBy}
								onChange={(e) =>
									updateFilter('sortBy', e.target.value as OrderSortOption)
								}
								className="orders-filter-select"
							>
								{Object.entries(SORT_LABELS).map(([value, label]) => (
									<option key={value} value={value}>
										{label}
									</option>
								))}
							</select>
						</label>
					</div>

					{/* Result Summary & Active Filter Chips */}
					{(isFiltered || orders.length > 0) && !loading && !fetchError && (
						<div className="orders-filter-meta">
							<span className="orders-result-count">
								Hiển thị <strong>{filteredOrders.length}</strong> / {orders.length}{' '}
								đơn hàng
							</span>

							{activeFilterChips.length > 0 && (
								<div className="orders-active-chips">
									{activeFilterChips.map((chip) => (
										<button
											key={chip.key}
											type="button"
											className="orders-filter-chip"
											onClick={chip.onRemove}
										>
											<span>{chip.label}</span>
											<X size={13} />
										</button>
									))}
								</div>
							)}

							{isFiltered && (
								<button
									type="button"
									className="orders-reset-btn"
									onClick={resetFilters}
								>
									<RotateCcw size={14} />
									Đặt lại bộ lọc
								</button>
							)}
						</div>
					)}
				</section>

				{/* Main Content */}
				{loading ? (
					<div className="orders-skeleton-list" aria-busy="true">
						{[1, 2, 3].map((item) => (
							<div key={item} className="orders-skeleton-card">
								<div className="orders-skeleton-header">
									<div className="orders-skeleton-line orders-skeleton-line--md" />
									<div className="orders-skeleton-line orders-skeleton-line--sm" />
								</div>
								<div className="orders-skeleton-body">
									<div className="orders-skeleton-thumb" />
									<div className="orders-skeleton-text">
										<div className="orders-skeleton-line orders-skeleton-line--lg" />
										<div className="orders-skeleton-line orders-skeleton-line--sm" />
									</div>
								</div>
								<div className="orders-skeleton-footer">
									<div className="orders-skeleton-line orders-skeleton-line--md" />
									<div className="orders-skeleton-line orders-skeleton-line--btn" />
								</div>
							</div>
						))}
					</div>
				) : fetchError ? (
					<div className="orders-state-card orders-state-card--error">
						<div className="orders-state-icon orders-state-icon--error">
							<AlertCircle size={30} />
						</div>
						<h2>Đã xảy ra lỗi</h2>
						<p>{fetchError}</p>
						<button type="button" className="orders-primary-btn" onClick={fetchOrders}>
							<RefreshCw size={16} />
							Thử tải lại
						</button>
					</div>
				) : orders.length === 0 ? (
					<div className="orders-state-card">
						<div className="orders-state-icon">
							<ShoppingBag size={32} />
						</div>
						<h2>Bạn chưa có đơn hàng nào</h2>
						<p>
							Khám phá bộ sưu tập truyện giấy chất lượng cao và đặt đơn hàng đầu tiên
							của bạn ngay hôm nay!
						</p>
						<Link to="/physical-comics" className="orders-primary-btn">
							Khám phá truyện giấy
							<ChevronRight size={18} />
						</Link>
					</div>
				) : filteredOrders.length === 0 ? (
					<div className="orders-state-card">
						<div className="orders-state-icon">
							<Search size={30} />
						</div>
						<h2>Không tìm thấy đơn hàng phù hợp</h2>
						<p>
							Thử điều chỉnh từ khóa tìm kiếm, khoảng thời gian hoặc trạng thái đơn
							hàng để xem thêm kết quả.
						</p>
						<button type="button" className="orders-primary-btn" onClick={resetFilters}>
							<RotateCcw size={16} />
							Xóa toàn bộ bộ lọc
						</button>
					</div>
				) : (
					<div className="orders-list">
						{filteredOrders.map((order, index) => {
							const statusMeta = getStatusMeta(order.status);
							const displayCode = order.transactionCode || `#${order.id}`;
							const totalItemsCount = Array.isArray(order.items)
								? order.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0)
								: 0;
							const paymentUpper = (order.paymentMethod || '').toUpperCase();
							const isCopied = copiedOrderId === order.id;

							return (
								<motion.article
									key={order.id}
									className="orders-card"
									initial={{ opacity: 0, y: 14 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{
										duration: 0.28,
										delay: Math.min(index * 0.04, 0.24),
										ease: EASE_STANDARD,
									}}
								>
									{/* Card Header */}
									<div className="orders-card-header">
										<div className="orders-card-header-left">
											<div className="orders-code-group">
												<span className="orders-code-label">Mã đơn</span>
												<span className="orders-code-value">
													{displayCode}
												</span>
												<button
													type="button"
													className="orders-copy-btn"
													onClick={() => handleCopyCode(order)}
													title="Sao chép mã đơn hàng"
													aria-label={`Sao chép mã đơn ${displayCode}`}
												>
													{isCopied ? (
														<Check size={14} />
													) : (
														<Copy size={14} />
													)}
												</button>
											</div>

											<span className="orders-header-divider" aria-hidden="true" />

											<span className="orders-date-meta">
												<Calendar size={14} />
												{formatDate(order.createdAt)}
											</span>

											{paymentUpper && (
												<span
													className={`orders-payment-pill orders-payment-pill--${paymentUpper.toLowerCase()}`}
												>
													{paymentUpper === 'VNPAY' ? (
														<CreditCard size={13} />
													) : (
														<Banknote size={13} />
													)}
													{paymentUpper === 'VNPAY' ? 'VNPay' : 'COD'}
												</span>
											)}
										</div>

										<span
											className={`orders-status-badge orders-status-badge--${statusMeta.className}`}
										>
											{statusMeta.icon}
											{statusMeta.label}
										</span>
									</div>

									{/* Card Body */}
									{order.items && order.items.length > 0 && (
										<div className="orders-card-body">
											<div className="orders-items-list">
												{order.items.slice(0, 3).map((item) => (
													<Link
														key={item.id}
														to={`/orders/${order.id}`}
														className="orders-item-row"
													>
														<img
															src={normalizeOrderImageUrl(
																item.coverImageUrl,
																SERVER_URL,
															)}
															alt={item.title}
															className="orders-item-thumb"
															loading="lazy"
															onError={(e) => {
																const target =
																	e.currentTarget;
																if (
																	target.src !==
																	FALLBACK_COVER_DATA_URI
																) {
																	target.src =
																		FALLBACK_COVER_DATA_URI;
																}
															}}
														/>
														<div className="orders-item-info">
															<h3 className="orders-item-title">
																{item.title}
															</h3>
															<div className="orders-item-sub">
																<span className="orders-item-qty">
																	Số lượng: ×{item.quantity}
																</span>
																<span className="orders-item-unit-price">
																	{formatVndPrice(
																		Number(item.price),
																	)}
																</span>
															</div>
														</div>
														<div className="orders-item-subtotal">
															{formatVndPrice(
																Number(item.price) *
																	Number(item.quantity),
															)}
														</div>
													</Link>
												))}
											</div>

											{order.items.length > 3 && (
												<Link
													to={`/orders/${order.id}`}
													className="orders-more-items"
												>
													+{order.items.length - 3} sản phẩm khác trong
													đơn hàng này
												</Link>
											)}
										</div>
									)}

									{/* Card Footer */}
									<div className="orders-card-footer">
										<div className="orders-footer-summary">
											<span className="orders-items-count">
												{totalItemsCount > 0
													? `${totalItemsCount} sản phẩm`
													: 'Đơn hàng'}
											</span>
											<div className="orders-total-group">
												<span className="orders-total-label">
													Tổng thanh toán:
												</span>
												<span className="orders-total-amount">
													{formatVndPrice(Number(order.totalAmount))}
												</span>
											</div>
										</div>

										<div className="orders-card-actions">
											{order.status === 'DELIVERED' && (
												<button
													type="button"
													className="orders-btn orders-btn--receive"
													onClick={() => setConfirmOrder(order)}
												>
													<PackageCheck size={16} />
													Đã nhận được hàng
												</button>
											)}

											<Link
												to={`/orders/${order.id}`}
												className="orders-btn orders-btn--detail"
											>
												Xem chi tiết
												<ChevronRight size={16} />
											</Link>
										</div>
									</div>
								</motion.article>
							);
						})}
					</div>
				)}
			</div>

			{/* Confirm Receive Order Modal */}
			<AnimatePresence>
				{confirmOrder && (
					<motion.div
						className="orders-modal-backdrop"
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						onClick={() => {
							if (!submittingReceive) setConfirmOrder(null);
						}}
					>
						<motion.div
							className="orders-modal"
							role="dialog"
							aria-modal="true"
							aria-labelledby="orders-confirm-modal-title"
							initial={{ opacity: 0, scale: 0.95, y: 12 }}
							animate={{ opacity: 1, scale: 1, y: 0 }}
							exit={{ opacity: 0, scale: 0.95, y: 12 }}
							transition={{ duration: 0.2, ease: EASE_STANDARD }}
							onClick={(e) => e.stopPropagation()}
						>
							<div className="orders-modal-icon">
								<PackageCheck size={26} />
							</div>
							<h2 id="orders-confirm-modal-title" className="orders-modal-title">
								Xác nhận đã nhận hàng?
							</h2>
							<p className="orders-modal-desc">
								Bạn xác nhận đã nhận đủ sản phẩm và hàng nguyên vẹn cho đơn{' '}
								<strong>
									{confirmOrder.transactionCode || `#${confirmOrder.id}`}
								</strong>
								? Sau khi xác nhận, đơn hàng sẽ chuyển sang trạng thái{' '}
								<strong>Hoàn thành</strong>.
							</p>
							<div className="orders-modal-actions">
								<button
									type="button"
									className="orders-btn orders-btn--ghost"
									onClick={() => setConfirmOrder(null)}
									disabled={submittingReceive}
								>
									Chưa, để sau
								</button>
								<button
									type="button"
									className="orders-btn orders-btn--receive"
									onClick={handleConfirmReceiveOrder}
									disabled={submittingReceive}
								>
									{submittingReceive ? 'Đang xác nhận...' : 'Xác nhận đã nhận'}
								</button>
							</div>
						</motion.div>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
};

export default OrdersPage;
