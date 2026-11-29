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

type Period = 'day' | 'month' | 'year';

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
	stats: { revenue: number; users: number; orders: number; comics: number };
	operations?: { pending: number; shipping: number };
	charts: { revenue: Point[]; users: Point[]; orders: Point[] };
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
		VNPAY: 'VNPay',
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

const lineOptions: ChartOptions<'line'> = {
	responsive: true,
	maintainAspectRatio: false,
	plugins: {
		legend: { display: false },
		tooltip: {
			backgroundColor: '#16241f',
			titleColor: '#f3f7f5',
			bodyColor: '#d7e4de',
			padding: 10,
			cornerRadius: 8,
			callbacks: { label: (context) => currency(Number(context.parsed.y)) },
		},
	},
	interaction: { intersect: false, mode: 'index' },
	scales: {
		x: {
			grid: { display: false },
			border: { display: false },
			ticks: { color: '#74857e', maxTicksLimit: 7, maxRotation: 0, font: { size: 11 } },
		},
		y: {
			beginAtZero: true,
			border: { display: false },
			grid: { color: '#e9efec' },
			ticks: {
				color: '#74857e',
				maxTicksLimit: 5,
				font: { size: 11 },
				callback: (value) => compact(Number(value)),
			},
		},
	},
};

const barOptions: ChartOptions<'bar'> = {
	responsive: true,
	maintainAspectRatio: false,
	plugins: {
		legend: { display: false },
		tooltip: {
			backgroundColor: '#16241f',
			titleColor: '#f3f7f5',
			bodyColor: '#d7e4de',
			padding: 10,
			cornerRadius: 8,
		},
	},
	scales: {
		x: {
			grid: { display: false },
			border: { display: false },
			ticks: { maxTicksLimit: 6, maxRotation: 0, color: '#74857e', font: { size: 11 } },
		},
		y: {
			beginAtZero: true,
			border: { display: false },
			ticks: { precision: 0, maxTicksLimit: 4, color: '#74857e', font: { size: 11 } },
			grid: { color: '#e9efec' },
		},
	},
};

function chartLabel(value: string) {
	if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return `${value.slice(8)}/${value.slice(5, 7)}`;
	if (/^\d{4}-\d{2}$/.test(value)) return `Thg ${Number(value.slice(5))}`;
	return value;
}

export default function DashboardView({ onNavigate }: { onNavigate: (view: AdminView) => void }) {
	const { token } = useAuth();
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

	return (
		<div className="overview">
			<header className="overview-header">
				<div className="overview-title-group">
					<span className="overview-eyebrow">STORYVERSE / QUẢN TRỊ</span>
					<h1>Tổng quan</h1>
					<p>Doanh thu, độc giả và hoạt động cửa hàng.</p>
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

			<div className="overview-period-note">
				<span className="overview-period-badge">Báo cáo · {periodLabel}</span>
				<span className="overview-sync-status">
					{loading
						? 'Đang cập nhật…'
						: error
							? 'Không tải được dữ liệu'
							: updatedAt
								? `Cập nhật lúc ${updatedAt.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`
								: ''}
				</span>
			</div>

			{loading ? (
				<div className="overview-loading" role="status">
					<div className="overview-skeleton-grid">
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
						<section className="overview-metrics" aria-label="Chỉ số trong kỳ">
							<div className="overview-metric overview-metric-primary">
								<span className="overview-metric-label">Doanh thu đơn hàng</span>
								<strong className="overview-metric-value">
									{currency(data.stats.revenue)}
								</strong>
								<small className="overview-metric-hint">
									Đã thanh toán, hoàn thành hoặc đã giao
								</small>
							</div>

							<button
								type="button"
								className="overview-metric overview-metric-interactive"
								onClick={() => onNavigate('orders')}
							>
								<span className="overview-metric-label">
									Đơn hàng mới <FiArrowUpRight />
								</span>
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
								<span className="overview-metric-label">
									Thành viên mới <FiArrowUpRight />
								</span>
								<strong className="overview-metric-value">
									{number(data.stats.users)}
								</strong>
								<small className="overview-metric-hint">
									Đăng ký trong kỳ báo cáo
								</small>
							</button>
						</section>

						<div className="overview-main-grid">
							<section className="overview-panel overview-revenue">
								<div className="overview-panel-heading">
									<div>
										<span className="overview-kicker">KINH DOANH</span>
										<h2>Diễn biến doanh thu</h2>
									</div>
									<span className="overview-unit">VNĐ</span>
								</div>

								<div className="overview-line-chart">
									{data.charts.revenue.length ? (
										<Line
											aria-label={`Biểu đồ doanh thu ${periodLabel.toLowerCase()}`}
											role="img"
											options={lineOptions}
											data={{
												labels: data.charts.revenue.map((p) =>
													chartLabel(p.date),
												),
												datasets: [
													{
														label: 'Doanh thu',
														data: data.charts.revenue.map((p) =>
															Number(p.total),
														),
														borderColor: '#1f6f54',
														backgroundColor: 'rgba(31, 111, 84, 0.08)',
														fill: true,
														borderWidth: 2.2,
														tension: 0.25,
														pointRadius:
															data.charts.revenue.length === 1
																? 4.5
																: 2.5,
														pointHoverRadius: 5.5,
														pointBackgroundColor: '#1f6f54',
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
										Đơn hiện tại · không giới hạn theo kỳ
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
									<button
										type="button"
										className="overview-operations-cta"
										onClick={() => onNavigate('orders')}
									>
										Mở quản lý đơn hàng <FiArrowRight />
									</button>
								</section>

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
												options={barOptions}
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
															backgroundColor: '#98b8aa',
															hoverBackgroundColor: '#1f6f54',
															borderRadius: 4,
															maxBarThickness: 22,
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
							</aside>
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

						<div className="overview-bottom-grid">
							<section className="overview-panel">
								<div className="overview-panel-heading">
									<div>
										<span className="overview-kicker">SẢN PHẨM</span>
										<h2>Truyện bán chạy</h2>
										<p>Xếp theo số lượng bán · {periodLabel.toLowerCase()}</p>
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
											<span className="overview-rank">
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
									<span className="overview-unit">Toàn bộ kho</span>
								</div>

								<div className="overview-library-total">
									<strong>{number(data.stats.comics)}</strong>
									<span>truyện trong thư viện</span>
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
									6 thể loại có nhiều truyện nhất. Một truyện có thể thuộc nhiều
									thể loại.
								</p>
							</section>
						</div>
					</>
				)
			)}
		</div>
	);
}