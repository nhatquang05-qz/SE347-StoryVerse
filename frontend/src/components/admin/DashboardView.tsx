import { useEffect, useState } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import {
	Chart as ChartJS,
	CategoryScale,
	LinearScale,
	PointElement,
	LineElement,
	BarElement,
	Tooltip,
	Legend,
	Filler,
	type ChartOptions,
} from 'chart.js';
import {
	FiArrowUpRight,
	FiRefreshCw,
	FiArrowRight,
	FiBookOpen,
	FiAlertCircle,
	FiTrendingUp,
	FiShoppingBag,
	FiUsers,
	FiLayers,
	FiDollarSign,
	FiZap,
} from 'react-icons/fi';
import { useAuth } from '../../contexts/AuthContext';
import type { AdminView } from '../../pages/AdminPage';
import '../../assets/styles/DashboardView.css';

ChartJS.register(
	CategoryScale,
	LinearScale,
	PointElement,
	LineElement,
	BarElement,
	Tooltip,
	Legend,
	Filler,
);

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

type Period = 'day' | 'month' | 'year' | 'all';

interface Point {
	date: string;
	total?: number;
	count?: number;
}

interface Transaction {
	id: number;
	transactionCode?: string;
	orderId?: number;
	user_name?: string;
	amount: number;
	type: string;
	status: string;
	createdAt: string;
}

interface DashboardData {
	stats: {
		revenue: number;
		orderRevenue?: number;
		orderCost?: number;
		orderProfit?: number;
		rechargeRevenue?: number;
		rechargeCount?: number;
		totalRevenue?: number;
		actualProfit?: number;
		profitMargin?: number;
		users: number;
		orders: number;
		comics: number;
	};
	operations?: { pending: number; shipping: number; paymentFailed?: number };
	inventory?: {
		physicalTitles: number;
		totalUnits: number;
		totalInventoryValue: number;
		outOfStockCount: number;
		lowStockCount: number;
	};
	charts: {
		revenue: Point[];
		recharge?: Point[];
		profit?: Point[];
		users: Point[];
		orders: Point[];
	};
	transactions: Transaction[];
	topComics: {
		id: number;
		title: string;
		author: string;
		coverImageUrl?: string;
		salesCount: number;
		totalRevenue: number;
	}[];
	genreStats: { labels: string[]; data: number[] };
	revenueSource: { labels: string[]; data: number[] };
}

const periods: { key: Period; label: string }[] = [
	{ key: 'day', label: 'Hôm nay' },
	{ key: 'month', label: 'Tháng này' },
	{ key: 'year', label: 'Năm nay' },
	{ key: 'all', label: 'Toàn thời gian' },
];

const number = (value: number) => Number(value || 0).toLocaleString('vi-VN');
const currency = (value: number) => `${number(value)} đ`;
const compact = (value: number) =>
	new Intl.NumberFormat('vi-VN', { notation: 'compact', maximumFractionDigits: 1 }).format(value);

const typeLabel = (type: string) =>
	({ RECHARGE: 'Nạp xu', PURCHASE: 'Mua truyện', SUBSCRIBE: 'Gói VIP', VIP: 'Gói VIP' })[
		type?.toUpperCase()
	] ||
	type ||
	'Khác';

const paymentLabel = (label: string) =>
	({
		COD: 'Thanh toán khi nhận hàng',
		VNPAY: 'VNPay (Đơn hàng)',
		RECHARGE_VNPAY: 'Nạp xu (VNPay)',
		MOMO: 'MoMo',
		BANK_TRANSFER: 'Chuyển khoản',
	})[label?.toUpperCase()] || label;

function statusInfo(status: string) {
	const value = status?.toUpperCase();
	if (['SUCCESS', 'COMPLETED', 'PAID'].includes(value))
		return { label: 'Thành công', style: 'success' };
	if (['FAILED', 'CANCELLED'].includes(value))
		return { label: value === 'CANCELLED' ? 'Đã hủy' : 'Thất bại', style: 'failed' };
	if (['PENDING', 'PROCESSING'].includes(value))
		return { label: 'Đang xử lý', style: 'pending' };
	return { label: status || 'Chưa xác định', style: 'neutral' };
}

function chartLabel(value: string) {
	if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return `${value.slice(8)}/${value.slice(5, 7)}`;
	if (/^\d{4}-\d{2}$/.test(value)) return `Thg ${Number(value.slice(5))}`;
	return value;
}

export default function DashboardView({
	onNavigate,
	adminTheme = 'light',
}: {
	onNavigate: (view: AdminView) => void;
	adminTheme?: 'light' | 'dark';
}) {
	const { token } = useAuth();
	const isDark = adminTheme === 'dark';

	const accentColor = isDark ? '#747bff' : '#646cff';
	const accentArea = isDark ? 'rgba(116, 123, 255, 0.16)' : 'rgba(100, 108, 255, 0.12)';
	const barSoftColor = isDark ? 'rgba(116, 123, 255, 0.5)' : 'rgba(100, 108, 255, 0.45)';
	const tickColor = isDark ? '#94a3b8' : '#64748b';
	const gridColor = isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(15, 23, 42, 0.06)';
	const tooltipBg = isDark ? '#0b1120' : '#131c27';

	const themedLineOptions: ChartOptions<'line'> = {
		responsive: true,
		maintainAspectRatio: false,
		plugins: {
			legend: {
				display: true,
				position: 'top',
				align: 'end',
				labels: {
					color: tickColor,
					usePointStyle: true,
					pointStyle: 'circle',
					boxWidth: 8,
					boxHeight: 8,
					padding: 14,
					font: { size: 11, weight: 600 },
				},
			},
			tooltip: {
				backgroundColor: tooltipBg,
				titleColor: '#f8fafc',
				bodyColor: '#cbd5e1',
				borderColor: 'rgba(116, 123, 255, 0.35)',
				borderWidth: 1,
				padding: 10,
				cornerRadius: 8,
				callbacks: {
					label: (context) =>
						` ${context.dataset.label || ''}: ${currency(Number(context.parsed.y))}`,
				},
			},
		},
		interaction: { intersect: false, mode: 'index' },
		scales: {
			x: {
				grid: { display: false },
				border: { display: false },
				ticks: { color: tickColor, maxTicksLimit: 7, maxRotation: 0, font: { size: 11 } },
			},
			y: {
				beginAtZero: true,
				border: { display: false },
				grid: { color: gridColor },
				ticks: {
					color: tickColor,
					maxTicksLimit: 5,
					font: { size: 11 },
					callback: (value) => compact(Number(value)),
				},
			},
		},
	};

	const themedBarOptions: ChartOptions<'bar'> = {
		responsive: true,
		maintainAspectRatio: false,
		plugins: {
			legend: { display: false },
			tooltip: {
				backgroundColor: tooltipBg,
				titleColor: '#f8fafc',
				bodyColor: '#cbd5e1',
				borderColor: 'rgba(116, 123, 255, 0.35)',
				borderWidth: 1,
				padding: 10,
				cornerRadius: 8,
			},
		},
		scales: {
			x: {
				grid: { display: false },
				border: { display: false },
				ticks: { maxTicksLimit: 6, maxRotation: 0, color: tickColor, font: { size: 11 } },
			},
			y: {
				beginAtZero: true,
				border: { display: false },
				ticks: { precision: 0, maxTicksLimit: 4, color: tickColor, font: { size: 11 } },
				grid: { color: gridColor },
			},
		},
	};

	const [period, setPeriod] = useState<Period>('month');
	const [refresh, setRefresh] = useState(0);
	const [data, setData] = useState<DashboardData | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

	useEffect(() => {
		const controller = new AbortController();
		setLoading(true);
		setError('');
		setData(null);

		if (!token) {
			setError('Vui lòng đăng nhập tài khoản quản trị để xem báo cáo.');
			setLoading(false);
			return;
		}

		async function load() {
			try {
				const response = await fetch(`${API}/admin/dashboard-stats?period=${period}`, {
					headers: { Authorization: `Bearer ${token}` },
					signal: controller.signal,
				});
				if (!response.ok) throw new Error('Không thể tải báo cáo. Vui lòng thử lại.');
				const result = await response.json();
				if (!result.success || !result.data)
					throw new Error('Không nhận được dữ liệu báo cáo.');
				if (!controller.signal.aborted) {
					setData(result.data);
					setUpdatedAt(new Date());
				}
			} catch (err) {
				if (!controller.signal.aborted)
					setError(err instanceof Error ? err.message : 'Không thể tải báo cáo.');
			} finally {
				if (!controller.signal.aborted) setLoading(false);
			}
		}

		void load();
		return () => controller.abort();
	}, [token, period, refresh]);

	const periodLabel = periods.find((p) => p.key === period)!.label;
	const revenueSources =
		data?.revenueSource.labels
			.map((label, i) => ({ label, value: Number(data.revenueSource.data[i]) || 0 }))
			.sort((a, b) => b.value - a.value) || [];
	const totalSource = revenueSources.reduce((sum, source) => sum + source.value, 0);
	const genreMax = Math.max(1, ...(data?.genreStats.data.map(Number) || []));

	const orderRevenue = data ? Number(data.stats.orderRevenue ?? data.stats.revenue ?? 0) : 0;
	const orderCost = data ? Number(data.stats.orderCost ?? 0) : 0;
	const orderProfit = data ? Number(data.stats.orderProfit ?? orderRevenue - orderCost) : 0;
	const rechargeRevenue = data ? Number(data.stats.rechargeRevenue ?? 0) : 0;
	const rechargeCount = data ? Number(data.stats.rechargeCount ?? 0) : 0;
	const totalRevenue = data ? Number(data.stats.totalRevenue ?? orderRevenue + rechargeRevenue) : 0;
	const actualProfit = data ? Number(data.stats.actualProfit ?? orderProfit + rechargeRevenue) : 0;
	const profitMargin = data ? Number(data.stats.profitMargin ?? 0) : 0;

	const orderChartMap = new Map(
		(data?.charts.revenue || []).map((p) => [p.date, Number(p.total || 0)]),
	);
	const rechargeChartMap = new Map(
		(data?.charts.recharge || []).map((p) => [p.date, Number(p.total || 0)]),
	);
	const profitChartMap = new Map(
		(data?.charts.profit || []).map((p) => [p.date, Number(p.total || 0)]),
	);
	const mergedChartDates = [
		...new Set([
			...orderChartMap.keys(),
			...rechargeChartMap.keys(),
			...profitChartMap.keys(),
		]),
	].sort();

	const profitColor = isDark ? '#34d399' : '#10b981';
	const profitArea = isDark ? 'rgba(52, 211, 153, 0.14)' : 'rgba(16, 185, 129, 0.12)';
	const rechargeColor = isDark ? '#fbbf24' : '#f59e0b';

	return (
		<div className="overview">
			<header className="overview-header">
				<div className="overview-title-group">
					<span className="overview-eyebrow">STORYVERSE · BÁO CÁO QUẢN TRỊ</span>
					<h1>Tổng quan hệ thống</h1>
					<p>
						Theo dõi doanh thu, đơn hàng, độc giả và tồn kho ·{' '}
						<span className="overview-sync-inline">
							{loading
								? 'Đang cập nhật…'
								: error
									? 'Không tải được dữ liệu'
									: updatedAt
										? `Cập nhật lúc ${updatedAt.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`
										: periodLabel}
						</span>
					</p>
				</div>
				<div className="overview-controls">
					<div className="overview-periods" role="group" aria-label="Kỳ báo cáo">
						{periods.map((p) => (
							<button
								key={p.key}
								type="button"
								aria-pressed={period === p.key}
								className={period === p.key ? 'is-active' : ''}
								onClick={() => setPeriod(p.key)}
							>
								{p.label}
							</button>
						))}
					</div>
					<button
						type="button"
						className="overview-refresh"
						title="Làm mới số liệu"
						aria-label="Làm mới số liệu"
						disabled={loading}
						onClick={() => setRefresh((value) => value + 1)}
					>
						<FiRefreshCw className={loading ? 'is-spinning' : ''} />
					</button>
				</div>
			</header>

			{loading ? (
				<div className="overview-loading" role="status">
					<div className="overview-skeleton-grid">
						<div className="overview-skeleton-card" />
						<div className="overview-skeleton-card" />
						<div className="overview-skeleton-card" />
						<div className="overview-skeleton-card" />
					</div>
					<p>Đang tải số liệu báo cáo…</p>
				</div>
			) : error ? (
				<div className="overview-error" role="alert">
					<div className="overview-error-icon">
						<FiAlertCircle />
					</div>
					<h2>Chưa tải được tổng quan</h2>
					<p>{error}</p>
					<button type="button" onClick={() => setRefresh((value) => value + 1)}>
						Thử lại
					</button>
				</div>
			) : (
				data && (
					<>
						<section className="overview-finance-metrics" aria-label="Tài chính trong kỳ">
							<div className="overview-metric overview-metric-profit">
								<div className="overview-metric-top">
									<span className="overview-metric-label">Lợi nhuận thực tế</span>
									<span className="overview-metric-icon is-hero">
										<FiDollarSign />
									</span>
								</div>
								<strong className="overview-metric-value">
									{currency(actualProfit)}
								</strong>
								<small className="overview-metric-hint">
									Biên LN {profitMargin}% · Tổng thu {currency(totalRevenue)} − Giá
									vốn {currency(orderCost)}
								</small>
							</div>

							<div className="overview-metric overview-metric-primary">
								<div className="overview-metric-top">
									<span className="overview-metric-label">Doanh thu đơn hàng</span>
									<span className="overview-metric-icon is-hero">
										<FiTrendingUp />
									</span>
								</div>
								<strong className="overview-metric-value">
									{currency(orderRevenue)}
								</strong>
								<small className="overview-metric-hint">
									LN đơn: {currency(orderProfit)} · Giá vốn: {currency(orderCost)}
								</small>
							</div>

							<div className="overview-metric overview-metric-recharge">
								<div className="overview-metric-top">
									<span className="overview-metric-label">Doanh thu nạp xu</span>
									<span className="overview-metric-icon is-hero">
										<FiZap />
									</span>
								</div>
								<strong className="overview-metric-value">
									{currency(rechargeRevenue)}
								</strong>
								<small className="overview-metric-hint">
									{number(rechargeCount)} lượt nạp thành công ·{' '}
									{periodLabel.toLowerCase()}
								</small>
							</div>
						</section>

						<section className="overview-metrics overview-metrics--ops" aria-label="Chỉ số vận hành trong kỳ">
							<button
								type="button"
								className="overview-metric overview-metric-interactive"
								onClick={() => onNavigate('orders')}
							>
								<div className="overview-metric-top">
									<span className="overview-metric-label">
										Đơn hàng mới <FiArrowUpRight />
									</span>
									<span className="overview-metric-icon is-indigo">
										<FiShoppingBag />
									</span>
								</div>
								<strong className="overview-metric-value">
									{number(data.stats.orders)}
								</strong>
								<small className="overview-metric-hint">
									Tất cả trạng thái · {periodLabel.toLowerCase()}
								</small>
							</button>

							<button
								type="button"
								className="overview-metric overview-metric-interactive"
								onClick={() => onNavigate('users')}
							>
								<div className="overview-metric-top">
									<span className="overview-metric-label">
										Thành viên mới <FiArrowUpRight />
									</span>
									<span className="overview-metric-icon is-sky">
										<FiUsers />
									</span>
								</div>
								<strong className="overview-metric-value">
									{number(data.stats.users)}
								</strong>
								<small className="overview-metric-hint">
									Đăng ký trong kỳ báo cáo
								</small>
							</button>

							<button
								type="button"
								className="overview-metric overview-metric-interactive"
								onClick={() => onNavigate('digital')}
							>
								<div className="overview-metric-top">
									<span className="overview-metric-label">
										Thư viện truyện <FiArrowUpRight />
									</span>
									<span className="overview-metric-icon is-violet">
										<FiLayers />
									</span>
								</div>
								<strong className="overview-metric-value">
									{number(data.stats.comics)}
								</strong>
								<small className="overview-metric-hint">
									{data.inventory
										? `${number(data.inventory.totalUnits)} cuốn truyện giấy trong kho`
										: 'Tổng đầu truyện đang quản lý'}
								</small>
							</button>
						</section>

						<div className="overview-main-grid">
							<section className="overview-panel overview-revenue">
								<div className="overview-panel-heading">
									<div>
										<span className="overview-kicker">KINH DOANH</span>
										<h2>Diễn biến doanh thu &amp; lợi nhuận</h2>
									</div>
									<span className="overview-unit">VNĐ · {periodLabel}</span>
								</div>

								<div className="overview-line-chart">
									{mergedChartDates.length ? (
										<Line
											aria-label={`Biểu đồ doanh thu và lợi nhuận ${periodLabel.toLowerCase()}`}
											role="img"
											options={themedLineOptions}
											data={{
												labels: mergedChartDates.map((d) => chartLabel(d)),
												datasets: [
													{
														label: 'Lợi nhuận thực tế',
														data: mergedChartDates.map(
															(d) => profitChartMap.get(d) ?? 0,
														),
														borderColor: profitColor,
														backgroundColor: profitArea,
														fill: true,
														borderWidth: 2.5,
														tension: 0.32,
														pointRadius:
															mergedChartDates.length === 1 ? 5 : 3,
														pointHoverRadius: 6,
														pointBackgroundColor: profitColor,
														pointBorderColor: isDark
															? '#161f2e'
															: '#ffffff',
														pointBorderWidth: 2,
													},
													{
														label: 'Doanh thu đơn hàng',
														data: mergedChartDates.map(
															(d) => orderChartMap.get(d) ?? 0,
														),
														borderColor: accentColor,
														backgroundColor: accentArea,
														fill: false,
														borderWidth: 2,
														tension: 0.32,
														pointRadius:
															mergedChartDates.length === 1 ? 5 : 2.5,
														pointHoverRadius: 6,
														pointBackgroundColor: accentColor,
														pointBorderColor: isDark
															? '#161f2e'
															: '#ffffff',
														pointBorderWidth: 2,
													},
													{
														label: 'Doanh thu nạp xu',
														data: mergedChartDates.map(
															(d) => rechargeChartMap.get(d) ?? 0,
														),
														borderColor: rechargeColor,
														backgroundColor: 'transparent',
														fill: false,
														borderWidth: 2,
														borderDash: [5, 4],
														tension: 0.32,
														pointRadius:
															mergedChartDates.length === 1 ? 5 : 2.5,
														pointHoverRadius: 6,
														pointBackgroundColor: rechargeColor,
														pointBorderColor: isDark
															? '#161f2e'
															: '#ffffff',
														pointBorderWidth: 2,
													},
												],
											}}
										/>
									) : (
										<div className="overview-empty">
											Chưa phát sinh doanh thu trong kỳ này.
										</div>
									)}
								</div>

								<div className="overview-payment">
									<h3>Theo phương thức thanh toán</h3>
									{totalSource > 0 ? (
										<>
											<div
												className="overview-payment-track"
												aria-hidden="true"
											>
												{revenueSources.map((source, i) => (
													<span
														key={source.label}
														className={`overview-source-${i % 4}`}
														style={{
															width: `${(source.value / totalSource) * 100}%`,
														}}
													/>
												))}
											</div>
											<div className="overview-payment-list">
												{revenueSources.map((source, i) => (
													<div
														key={source.label}
														className="overview-payment-item"
													>
														<span className="overview-payment-name">
															<i
																className={`overview-source-${i % 4}`}
															/>
															{paymentLabel(source.label)}
														</span>
														<strong className="overview-payment-amount">
															{currency(source.value)}{' '}
															<small>
																{(
																	(source.value / totalSource) *
																	100
																).toFixed(0)}
																%
															</small>
														</strong>
													</div>
												))}
											</div>
										</>
									) : (
										<p className="overview-muted">
											Chưa có thanh toán được ghi nhận.
										</p>
									)}
								</div>
							</section>

							<aside className="overview-side">
								<section className="overview-operations">
									<div className="overview-panel-heading">
										<div>
											<span className="overview-kicker">VẬN HÀNH</span>
											<h2>Theo dõi đơn hàng</h2>
										</div>
										<span className="overview-live-dot" aria-hidden="true" />
									</div>
									<p className="overview-operations-sub">
										Trạng thái xử lý thực tế · toàn thời gian
									</p>
									<div className="overview-operation-row">
										<span>Chờ thanh toán</span>
										<strong>
											{data.operations
												? number(data.operations.pending)
												: '—'}
										</strong>
									</div>
									<div className="overview-operation-row">
										<span>Đang giao hàng</span>
										<strong>
											{data.operations
												? number(data.operations.shipping)
												: '—'}
										</strong>
									</div>
									<div className="overview-operation-row">
										<span>Thanh toán thất bại</span>
										<strong>
											{data.operations
												? number(data.operations.paymentFailed ?? 0)
												: '—'}
										</strong>
									</div>
									<button
										type="button"
										className="overview-operations-cta"
										onClick={() => onNavigate('orders')}
									>
										Mở quản lý đơn hàng <FiArrowRight />
									</button>
								</section>

								{data.inventory && (
									<section className="overview-panel overview-inventory-panel">
										<div className="overview-panel-heading">
											<div>
												<span className="overview-kicker">KHO HÀNG</span>
												<h2>Tồn kho truyện giấy</h2>
											</div>
											<button
												type="button"
												className="overview-text-button"
												onClick={() => onNavigate('physical')}
											>
												Mở truyện giấy <FiArrowUpRight />
											</button>
										</div>
										<div className="overview-inventory-summary">
											<div className="overview-inv-row">
												<span>Tổng tồn kho</span>
												<strong>
													{number(data.inventory.totalUnits)} cuốn
												</strong>
											</div>
											<div className="overview-inv-row">
												<span>Giá trị nhập kho</span>
												<strong>
													{currency(data.inventory.totalInventoryValue)}
												</strong>
											</div>
											<div className="overview-inv-row">
												<span>Sắp hết hàng</span>
												<strong
													className={
														data.inventory.lowStockCount > 0
															? 'overview-inv-warn'
															: ''
													}
												>
													{number(data.inventory.lowStockCount)} đầu truyện
												</strong>
											</div>
											<div className="overview-inv-row">
												<span>Hết hàng</span>
												<strong
													className={
														data.inventory.outOfStockCount > 0
															? 'overview-inv-danger'
															: ''
													}
												>
													{number(data.inventory.outOfStockCount)} đầu
													truyện
												</strong>
											</div>
										</div>
									</section>
								)}
							</aside>
						</div>

						<div className="overview-insights-grid">
							<section className="overview-panel overview-readers">
								<div className="overview-panel-heading">
									<div>
										<span className="overview-kicker">ĐỘC GIẢ</span>
										<h2>Thành viên mới</h2>
									</div>
									<strong className="overview-readers-count">
										{number(data.stats.users)}
									</strong>
								</div>
								<div className="overview-bar-chart">
									{data.charts.users.length ? (
										<Bar
											role="img"
											aria-label="Thành viên đăng ký theo thời gian"
											options={themedBarOptions}
											data={{
												labels: data.charts.users.map((p) =>
													chartLabel(p.date),
												),
												datasets: [
													{
														label: 'Thành viên mới',
														data: data.charts.users.map((p) =>
															Number(p.count),
														),
														backgroundColor: barSoftColor,
														hoverBackgroundColor: accentColor,
														borderRadius: 6,
														maxBarThickness: 24,
													},
												],
											}}
										/>
									) : (
										<div className="overview-empty">
											Chưa có đăng ký mới trong kỳ.
										</div>
									)}
								</div>
							</section>

							<section className="overview-panel">
								<div className="overview-panel-heading">
									<div>
										<span className="overview-kicker">SẢN PHẨM</span>
										<h2>Truyện bán chạy</h2>
										<p>Xếp theo số lượng · {periodLabel.toLowerCase()}</p>
									</div>
									<button
										type="button"
										className="overview-text-button"
										onClick={() => onNavigate('physical')}
									>
										Kho truyện <FiArrowUpRight />
									</button>
								</div>

								<ol className="overview-bestsellers">
									{data.topComics.map((comic, index) => (
										<li key={comic.id} className="overview-bestseller-item">
											<span
												className={`overview-rank ${index < 3 ? 'is-top' : ''}`}
											>
												{String(index + 1).padStart(2, '0')}
											</span>
											<div className="overview-cover">
												{comic.coverImageUrl ? (
													<img
														src={comic.coverImageUrl}
														alt={comic.title}
														loading="lazy"
														onError={(event) => {
															event.currentTarget.style.display =
																'none';
														}}
													/>
												) : (
													<FiBookOpen />
												)}
											</div>
											<div className="overview-comic-title">
												<strong>{comic.title}</strong>
												<small>{comic.author || 'Chưa rõ tác giả'}</small>
											</div>
											<div className="overview-comic-sales">
												<strong>
													{number(comic.salesCount)} <small>cuốn</small>
												</strong>
												<small>{currency(comic.totalRevenue)}</small>
											</div>
										</li>
									))}
								</ol>

								{!data.topComics.length && (
									<div className="overview-empty">
										Chưa có truyện bán ra trong kỳ này.
									</div>
								)}
							</section>

							<section className="overview-panel overview-library">
								<div className="overview-panel-heading">
									<div>
										<span className="overview-kicker">KHO NỘI DUNG</span>
										<h2>Cơ cấu thể loại</h2>
									</div>
									<span className="overview-unit">Top 6</span>
								</div>

								<div className="overview-genres">
									{data.genreStats.labels.map((label, i) => (
										<div key={label} className="overview-genre-row">
											<div className="overview-genre-meta">
												<span>{label}</span>
												<strong>{number(data.genreStats.data[i])}</strong>
											</div>
											<div className="overview-genre-track">
												<span
													className="overview-genre-fill"
													style={{
														width: `${(Number(data.genreStats.data[i]) / genreMax) * 100}%`,
													}}
												/>
											</div>
										</div>
									))}
								</div>

								{!data.genreStats.labels.length && (
									<p className="overview-muted">Chưa có dữ liệu thể loại.</p>
								)}

								<p className="overview-footnote">
									Một truyện có thể thuộc nhiều thể loại khác nhau.
								</p>
							</section>
						</div>

						<section className="overview-panel overview-transactions">
							<div className="overview-panel-heading">
								<div>
									<span className="overview-kicker">DÒNG TIỀN</span>
									<h2>Giao dịch gần nhất</h2>
									<p>10 giao dịch mới nhất · tất cả thời gian</p>
								</div>
								<span className="overview-count">
									{data.transactions.length} giao dịch
								</span>
							</div>

							<div className="overview-table-scroll">
								<table>
									<thead>
										<tr>
											<th scope="col">Giao dịch / khách hàng</th>
											<th scope="col">Nội dung</th>
											<th scope="col" className="overview-align-right">
												Số tiền
											</th>
											<th scope="col">Trạng thái</th>
											<th scope="col" className="overview-align-right">
												Thời gian
											</th>
										</tr>
									</thead>
									<tbody>
										{data.transactions.map((tx) => {
											const status = statusInfo(tx.status);
											return (
												<tr key={tx.id}>
													<td>
														<strong className="overview-tx-code">
															{tx.transactionCode ||
																tx.orderId ||
																`#${tx.id}`}
														</strong>
														<small className="overview-tx-user">
															{tx.user_name || 'Không rõ khách hàng'}
														</small>
													</td>
													<td>{typeLabel(tx.type)}</td>
													<td className="overview-align-right overview-money">
														{currency(tx.amount)}
													</td>
													<td>
														<span
															className={`overview-status overview-status-${status.style}`}
														>
															{status.label}
														</span>
													</td>
													<td className="overview-align-right overview-time-cell">
														<time dateTime={tx.createdAt}>
															{new Date(
																tx.createdAt,
															).toLocaleDateString('vi-VN')}
															<small>
																{new Date(
																	tx.createdAt,
																).toLocaleTimeString('vi-VN', {
																	hour: '2-digit',
																	minute: '2-digit',
																})}
															</small>
														</time>
													</td>
												</tr>
											);
										})}
										{!data.transactions.length && (
											<tr>
												<td colSpan={5} className="overview-empty">
													Chưa có giao dịch nào.
												</td>
											</tr>
										)}
									</tbody>
								</table>
							</div>
						</section>
					</>
				)
			)}
		</div>
	);
}
