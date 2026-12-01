import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import axios from 'axios';
import {
	AlertCircle,
	ArrowLeft,
	Banknote,
	Calendar,
	Check,
	CheckCircle2,
	Clock,
	Copy,
	CreditCard,
	ExternalLink,
	MapPin,
	MessageSquareWarning,
	Package,
	PackageCheck,
	Phone,
	RefreshCw,
	ShoppingBag,
	Star,
	Truck,
	User,
	XCircle,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import ComplaintModal from '../components/popups/ComplaintModal';
import ReviewModal from '../components/popups/ReviewModal';
import { getApiBaseUrl, getApiOrigin } from '../utils/apiConfig';
import { formatVndPrice, normalizeOrderImageUrl } from '../utils/shoppingUtils';
import type { ComplaintRecord } from '../types/complaintTypes';
import {
	canCreateComplaintForOrderStatus,
	getComplaintReasonLabel,
	getComplaintResolutionLabel,
	getComplaintStatusMeta,
	getComplaintStepIndex,
	parseComplaintImages,
} from '../utils/complaintUtils';
import '../assets/styles/OrderDetailPage.css';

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
	title: string;
	coverImageUrl: string;
	quantity: number;
	price: number;
	comicId: number;
	isReviewed: number | boolean;
}

interface OrderDetail {
	id: number;
	transactionCode?: string | null;
	totalAmount: number | string;
	createdAt: string;
	address: string;
	fullName: string;
	phone: string;
	status: string;
	paymentMethod: string;
	paymentFailureReason?: string | null;
	items: OrderItem[];
}

interface StatusMeta {
	label: string;
	className: string;
	icon: React.ReactNode;
}

const PROGRESS_STEPS = [
	{ key: 'PLACED', label: 'Đặt hàng', icon: <ShoppingBag size={16} /> },
	{ key: 'PROCESSING', label: 'Chuẩn bị hàng', icon: <Package size={16} /> },
	{ key: 'SHIPPING', label: 'Vận chuyển', icon: <Truck size={16} /> },
	{ key: 'COMPLETED', label: 'Hoàn thành', icon: <CheckCircle2 size={16} /> },
];

const getProgressStepIndex = (status: string): number => {
	switch (status) {
		case 'PENDING':
			return 0;
		case 'PAID':
		case 'PROCESSING':
			return 1;
		case 'SHIPPING':
		case 'DELIVERED':
			return 2;
		case 'COMPLETED':
		case 'SUCCESS':
			return 3;
		default:
			return -1;
	}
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
		case 'SUCCESS':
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
		hour: '2-digit',
		minute: '2-digit',
		day: '2-digit',
		month: '2-digit',
		year: 'numeric',
	});
};

const OrderDetailPage: React.FC = () => {
	const { orderId } = useParams<{ orderId: string }>();
	const { token, loading: authLoading } = useAuth();
	const { showToast } = useToast();
	const navigate = useNavigate();

	const [order, setOrder] = useState<OrderDetail | null>(null);
	const [loading, setLoading] = useState(true);
	const [fetchError, setFetchError] = useState<string | null>(null);
	const [copiedCode, setCopiedCode] = useState(false);

	const [complaint, setComplaint] = useState<ComplaintRecord | null>(null);
	const [showComplaintModal, setShowComplaintModal] = useState(false);

	const [showReviewModal, setShowReviewModal] = useState(false);
	const [selectedItem, setSelectedItem] = useState<OrderItem | null>(null);

	const [showReceiveModal, setShowReceiveModal] = useState(false);
	const [submittingReceive, setSubmittingReceive] = useState(false);

	const fetchOrderData = useCallback(async () => {
		if (!token || !orderId) {
			setOrder(null);
			setLoading(false);
			return;
		}
		setLoading(true);
		setFetchError(null);
		try {
			const res = await axios.get(`${API_URL}/orders/${orderId}`, {
				headers: { Authorization: `Bearer ${token}` },
			});
			setOrder((res.data.data || res.data) as OrderDetail);

			try {
				const resComp = await axios.get(`${API_URL}/complaints/order/${orderId}`, {
					headers: { Authorization: `Bearer ${token}` },
				});
				setComplaint((resComp.data.complaint as ComplaintRecord) || null);
			} catch {
				setComplaint(null);
			}
		} catch (error) {
			console.error('Lỗi tải chi tiết đơn hàng:', error);
			setOrder(null);
			setFetchError('Không thể tải thông tin đơn hàng. Đơn hàng không tồn tại hoặc đã xảy ra lỗi.');
		} finally {
			setLoading(false);
		}
	}, [orderId, token]);

	useEffect(() => {
		if (!authLoading) {
			fetchOrderData();
		}
	}, [authLoading, fetchOrderData]);

	useEffect(() => {
		if (!showReceiveModal) return;
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape' && !submittingReceive) {
				setShowReceiveModal(false);
			}
		};
		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [showReceiveModal, submittingReceive]);

	const itemsSubtotal = useMemo(() => {
		if (!order?.items) return 0;
		return order.items.reduce(
			(sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
			0,
		);
	}, [order]);

	const totalQuantity = useMemo(() => {
		if (!order?.items) return 0;
		return order.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
	}, [order]);

	const handleCopyCode = async () => {
		if (!order) return;
		const code = order.transactionCode || `#${order.id}`;
		try {
			await navigator.clipboard.writeText(code);
			setCopiedCode(true);
			showToast(`Đã sao chép mã đơn ${code}`, 'success');
			window.setTimeout(() => setCopiedCode(false), 1800);
		} catch {
			showToast('Không thể sao chép mã đơn hàng.', 'error');
		}
	};

	const handleOpenReview = (item: OrderItem) => {
		setSelectedItem(item);
		setShowReviewModal(true);
	};

	const handleConfirmReceive = async () => {
		if (!order || !token) return;
		setSubmittingReceive(true);
		try {
			const response = await fetch(`${API_URL}/orders/${order.id}/status`, {
				method: 'PUT',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify({ status: 'COMPLETED' }),
			});
			if (response.ok) {
				showToast('Xác nhận đã nhận hàng thành công!', 'success');
				setShowReceiveModal(false);
				await fetchOrderData();
			} else {
				showToast('Không thể cập nhật trạng thái đơn hàng.', 'error');
			}
		} catch {
			showToast('Lỗi kết nối tới máy chủ.', 'error');
		} finally {
			setSubmittingReceive(false);
		}
	};

	if (!authLoading && !token) {
		return (
			<div className="od-page">
				<div className="od-page-inner">
					<div className="od-state-card">
						<div className="od-state-icon">
							<ShoppingBag size={30} />
						</div>
						<h2>Đăng nhập để xem chi tiết đơn hàng</h2>
						<p>Vui lòng đăng nhập tài khoản đã đặt đơn để xem thông tin chi tiết.</p>
						<Link to="/login" className="od-btn od-btn--primary">
							Đăng nhập ngay
						</Link>
					</div>
				</div>
			</div>
		);
	}

	if (loading) {
		return (
			<div className="od-page">
				<div className="od-page-inner">
					<div className="od-skeleton-bar od-skeleton-bar--back" />
					<div className="od-skeleton-card">
						<div className="od-skeleton-row">
							<div className="od-skeleton-bar od-skeleton-bar--lg" />
							<div className="od-skeleton-bar od-skeleton-bar--sm" />
						</div>
						<div className="od-skeleton-steps">
							{[1, 2, 3, 4].map((step) => (
								<div key={step} className="od-skeleton-bar od-skeleton-bar--step" />
							))}
						</div>
						<div className="od-skeleton-grid">
							<div className="od-skeleton-box" />
							<div className="od-skeleton-box" />
						</div>
						<div className="od-skeleton-item">
							<div className="od-skeleton-thumb" />
							<div className="od-skeleton-item-lines">
								<div className="od-skeleton-bar od-skeleton-bar--lg" />
								<div className="od-skeleton-bar od-skeleton-bar--sm" />
							</div>
						</div>
					</div>
				</div>
			</div>
		);
	}

	if (fetchError || !order) {
		return (
			<div className="od-page">
				<div className="od-page-inner">
					<button
						type="button"
						onClick={() => navigate('/orders')}
						className="od-back-link"
					>
						<ArrowLeft size={17} />
						Quay lại lịch sử mua hàng
					</button>

					<div className="od-state-card od-state-card--error">
						<div className="od-state-icon od-state-icon--error">
							<AlertCircle size={30} />
						</div>
						<h2>Không tìm thấy đơn hàng</h2>
						<p>{fetchError || 'Đơn hàng bạn tìm kiếm không tồn tại hoặc đã bị xóa.'}</p>
						<div className="od-state-actions">
							<button
								type="button"
								className="od-btn od-btn--primary"
								onClick={fetchOrderData}
							>
								<RefreshCw size={16} />
								Thử lại
							</button>
							<Link to="/orders" className="od-btn od-btn--ghost">
								Về danh sách đơn hàng
							</Link>
						</div>
					</div>
				</div>
			</div>
		);
	}

	const statusMeta = getStatusMeta(order.status);
	const displayCode = order.transactionCode || `#${order.id}`;
	const paymentUpper = (order.paymentMethod || '').toUpperCase();
	const isPaid =
		order.status === 'PAID' ||
		order.status === 'PROCESSING' ||
		order.status === 'SHIPPING' ||
		order.status === 'DELIVERED' ||
		order.status === 'COMPLETED' ||
		order.status === 'SUCCESS';
	const isCodUnpaid =
		paymentUpper === 'COD' && !['COMPLETED', 'SUCCESS'].includes(order.status);
	const showAsPaid = isPaid && !isCodUnpaid;
	const isCompleted = order.status === 'COMPLETED' || order.status === 'SUCCESS';
	const canFileComplaint = canCreateComplaintForOrderStatus(order.status);
	const complaintImages = complaint ? parseComplaintImages(complaint.images) : [];
	const complaintMeta = complaint ? getComplaintStatusMeta(complaint.status) : null;
	const complaintStepIndex = complaint ? getComplaintStepIndex(complaint.status) : 0;
	const isCancelled = order.status === 'CANCELLED' || order.status === 'PAYMENT_FAILED';
	const activeStepIndex = getProgressStepIndex(order.status);
	const totalAmountNum = Number(order.totalAmount || 0);
	const discountAmount = Math.max(0, itemsSubtotal - totalAmountNum);

	return (
		<div className="od-page">
			<div className="od-page-inner">
				{/* Top Bar */}
				<div className="od-topbar">
					<button
						type="button"
						onClick={() => navigate('/orders')}
						className="od-back-link"
					>
						<ArrowLeft size={17} />
						Quay lại lịch sử mua hàng
					</button>
					<span className="od-topbar-meta">
						<Calendar size={14} />
						Đặt lúc {formatDate(order.createdAt)}
					</span>
				</div>

				{/* Hero Summary Card */}
				<motion.section
					className="od-hero"
					initial={{ opacity: 0, y: 12 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.32, ease: EASE_STANDARD }}
				>
					<div className="od-hero-header">
						<div className="od-hero-title-group">
							<span className="od-hero-kicker">
								<Package size={14} />
								Chi tiết đơn hàng
							</span>
							<div className="od-code-row">
								<h1 className="od-hero-code">{displayCode}</h1>
								<button
									type="button"
									className="od-copy-btn"
									onClick={handleCopyCode}
									title="Sao chép mã đơn hàng"
									aria-label={`Sao chép mã đơn ${displayCode}`}
								>
									{copiedCode ? <Check size={15} /> : <Copy size={15} />}
									<span>{copiedCode ? 'Đã chép' : 'Sao chép'}</span>
								</button>
							</div>
						</div>

						<span className={`od-status-badge od-status-badge--${statusMeta.className}`}>
							{statusMeta.icon}
							{statusMeta.label}
						</span>
					</div>

					{/* Order Progress Timeline OR Cancelled Notice */}
					{isCancelled ? (
						<div className="od-cancelled-banner">
							<XCircle size={20} />
							<div>
								<strong>
									{order.status === 'PAYMENT_FAILED'
										? 'Thanh toán không thành công'
										: 'Đơn hàng đã bị hủy'}
								</strong>
								<p>
									{order.paymentFailureReason ||
										'Đơn hàng này đã dừng xử lý. Nếu bạn cần hỗ trợ, vui lòng liên hệ đội ngũ StoryVerse.'}
								</p>
							</div>
						</div>
					) : (
						<div className="od-stepper" aria-label="Tiến độ đơn hàng">
							{PROGRESS_STEPS.map((step, index) => {
								const isDone = index < activeStepIndex || isCompleted;
								const isCurrent = index === activeStepIndex && !isCompleted;
								return (
									<div
										key={step.key}
										className={`od-step ${isDone ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''}`}
									>
										{index > 0 && (
											<span
												className={`od-step-line ${isDone || isCurrent ? 'is-filled' : ''}`}
												aria-hidden="true"
											/>
										)}
										<div className="od-step-circle">
											{isDone ? <Check size={15} /> : step.icon}
										</div>
										<span className="od-step-label">{step.label}</span>
									</div>
								);
							})}
						</div>
					)}

					{order.status === 'DELIVERED' && (
						<div className="od-delivered-cta">
							<div className="od-delivered-cta-text">
								<PackageCheck size={20} />
								<div>
									<strong>Đơn hàng đã được giao đến bạn!</strong>
									<p>
										Kiểm tra kỹ sản phẩm trước khi xác nhận đã nhận hàng. Nếu
										sản phẩm bị hư hỏng, thiếu hoặc sai hàng, bạn có thể gửi
										khiếu nại ngay.
									</p>
								</div>
							</div>
							<div className="od-delivered-cta-actions">
								{!complaint && (
									<button
										type="button"
										className="od-btn od-btn--complaint"
										onClick={() => setShowComplaintModal(true)}
									>
										<MessageSquareWarning size={16} />
										Hàng có vấn đề? Khiếu nại
									</button>
								)}
								<button
									type="button"
									className="od-btn od-btn--receive"
									onClick={() => setShowReceiveModal(true)}
								>
									<PackageCheck size={16} />
									Đã nhận được hàng
								</button>
							</div>
						</div>
					)}
				</motion.section>

				{/* Info Cards Grid */}
				<motion.section
					className="od-info-grid"
					initial={{ opacity: 0, y: 12 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.34, delay: 0.05, ease: EASE_STANDARD }}
				>
					<div className="od-card">
						<div className="od-card-head">
							<MapPin size={17} />
							<h2>Thông tin nhận hàng</h2>
						</div>
						<div className="od-info-list">
							<div className="od-info-line">
								<span className="od-info-icon">
									<User size={15} />
								</span>
								<div>
									<span className="od-info-label">Người nhận</span>
									<strong className="od-info-value">
										{order.fullName || 'Chưa cập nhật'}
									</strong>
								</div>
							</div>
							<div className="od-info-line">
								<span className="od-info-icon">
									<Phone size={15} />
								</span>
								<div>
									<span className="od-info-label">Số điện thoại</span>
									<strong className="od-info-value">
										{order.phone || 'Chưa cập nhật'}
									</strong>
								</div>
							</div>
							<div className="od-info-line">
								<span className="od-info-icon">
									<MapPin size={15} />
								</span>
								<div>
									<span className="od-info-label">Địa chỉ giao hàng</span>
									<p className="od-info-address">
										{order.address || 'Chưa cập nhật'}
									</p>
								</div>
							</div>
						</div>
					</div>

					<div className="od-card">
						<div className="od-card-head">
							<CreditCard size={17} />
							<h2>Thanh toán & hóa đơn</h2>
						</div>
						<div className="od-payment-rows">
							<div className="od-payment-row">
								<span className="od-info-label">Phương thức</span>
								<span
									className={`od-payment-pill od-payment-pill--${paymentUpper.toLowerCase()}`}
								>
									{paymentUpper === 'VNPAY' ? (
										<CreditCard size={14} />
									) : (
										<Banknote size={14} />
									)}
									{paymentUpper === 'VNPAY'
										? 'VNPay'
										: paymentUpper === 'COD'
											? 'Thanh toán khi nhận hàng (COD)'
											: order.paymentMethod || '—'}
								</span>
							</div>

							<div className="od-payment-row">
								<span className="od-info-label">Trạng thái thanh toán</span>
								<span
									className={`od-pay-status ${showAsPaid ? 'is-paid' : 'is-unpaid'}`}
								>
									{showAsPaid ? 'Đã thanh toán' : 'Chưa thanh toán'}
								</span>
							</div>

							<div className="od-payment-row">
								<span className="od-info-label">Tổng số lượng</span>
								<strong className="od-info-value">{totalQuantity} cuốn</strong>
							</div>
						</div>
					</div>
				</motion.section>

				{/* Items & Totals Card */}
				<motion.section
					className="od-card od-items-card"
					initial={{ opacity: 0, y: 12 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.36, delay: 0.1, ease: EASE_STANDARD }}
				>
					<div className="od-card-head od-card-head--between">
						<div className="od-card-head-title">
							<Package size={17} />
							<h2>Sản phẩm trong đơn ({order.items ? order.items.length : 0})</h2>
						</div>
						{isCompleted && (
							<span className="od-card-head-hint">
								Bạn có thể đánh giá từng sản phẩm bên dưới
							</span>
						)}
					</div>

					<div className="od-items-list">
						{order.items?.map((item) => {
							const lineSubtotal =
								Number(item.price || 0) * Number(item.quantity || 0);
							return (
								<div key={item.id} className="od-item">
									<Link
										to={`/comic/${item.comicId}`}
										className="od-item-thumb-link"
									>
										<img
											src={normalizeOrderImageUrl(
												item.coverImageUrl,
												SERVER_URL,
											)}
											alt={item.title}
											className="od-item-thumb"
											loading="lazy"
											onError={(e) => {
												const target = e.currentTarget;
												if (target.src !== FALLBACK_COVER_DATA_URI) {
													target.src = FALLBACK_COVER_DATA_URI;
												}
											}}
										/>
									</Link>

									<div className="od-item-body">
										<Link
											to={`/comic/${item.comicId}`}
											className="od-item-title"
										>
											{item.title}
											<ExternalLink size={13} className="od-item-link-icon" />
										</Link>

										<div className="od-item-meta">
											<span className="od-item-qty">×{item.quantity}</span>
											<span className="od-item-unit">
												Đơn giá: {formatVndPrice(Number(item.price))}
											</span>
										</div>

										{isCompleted && !item.isReviewed && (
											<button
												type="button"
												className="od-btn-review"
												onClick={() => handleOpenReview(item)}
											>
												<Star size={14} />
												Viết đánh giá
											</button>
										)}

										{isCompleted && !!item.isReviewed && (
											<span className="od-reviewed-pill">
												<CheckCircle2 size={14} />
												Đã đánh giá
											</span>
										)}
									</div>

									<div className="od-item-price-col">
										<span className="od-item-subtotal">
											{formatVndPrice(lineSubtotal)}
										</span>
									</div>
								</div>
							);
						})}
					</div>

					{/* Cost Breakdown Footer */}
					<div className="od-summary-footer">
						<div className="od-summary-rows">
							<div className="od-summary-row">
								<span>Tạm tính ({totalQuantity} sản phẩm)</span>
								<span>{formatVndPrice(itemsSubtotal)}</span>
							</div>

							{discountAmount > 0 && (
								<div className="od-summary-row od-summary-row--discount">
									<span>Giảm giá / Voucher</span>
									<span>-{formatVndPrice(discountAmount)}</span>
								</div>
							)}

							<div className="od-summary-row od-summary-row--final">
								<span>Tổng thanh toán</span>
								<span className="od-summary-total">
									{formatVndPrice(totalAmountNum)}
								</span>
							</div>
						</div>
					</div>
				</motion.section>

				{/* Complaint Tracking Card OR Create Complaint Prompt */}
				{complaint && complaintMeta ? (
					<motion.section
						className={`od-card od-complaint-card od-complaint-card--${complaintMeta.badgeClass}`}
						initial={{ opacity: 0, y: 12 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.36, delay: 0.12, ease: EASE_STANDARD }}
					>
						<div className="od-card-head od-card-head--between">
							<div className="od-card-head-title">
								<MessageSquareWarning size={18} />
								<h2>Theo dõi khiếu nại đơn hàng</h2>
							</div>
							<span
								className={`od-complaint-badge od-complaint-badge--${complaintMeta.badgeClass}`}
							>
								{complaintMeta.label}
							</span>
						</div>

						<div className="od-complaint-body">
							<div
								className="od-complaint-stepper"
								aria-label="Tiến độ giải quyết khiếu nại"
							>
								{[
									{
										label: 'Đã tiếp nhận',
										done: complaintStepIndex > 0,
										current: complaintStepIndex === 0,
										rejected: false,
									},
									{
										label: 'Đang xác minh',
										done: complaintStepIndex > 1,
										current: complaintStepIndex === 1,
										rejected: false,
									},
									{
										label:
											complaint.status === 'REJECTED'
												? 'Đã từ chối'
												: 'Đã giải quyết',
										done:
											complaintStepIndex >= 2 &&
											complaint.status !== 'REJECTED',
										current: false,
										rejected: complaint.status === 'REJECTED',
									},
								].map((step, idx) => (
									<div
										key={step.label}
										className={`od-complaint-step ${step.done ? 'is-done' : ''} ${step.current ? 'is-current' : ''} ${step.rejected ? 'is-rejected' : ''}`}
									>
										{idx > 0 && (
											<span
												className={`od-complaint-step-line ${idx <= complaintStepIndex ? 'is-filled' : ''}`}
												aria-hidden="true"
											/>
										)}
										<span className="od-complaint-step-dot">
											{step.rejected ? (
												<XCircle size={14} />
											) : step.done ? (
												<Check size={14} />
											) : (
												idx + 1
											)}
										</span>
										<span className="od-complaint-step-label">
											{step.label}
										</span>
									</div>
								))}
							</div>

							<div className="od-complaint-summary-grid">
								<div className="od-complaint-meta-item">
									<span className="od-info-label">Lý do khiếu nại</span>
									<strong>{getComplaintReasonLabel(complaint.reason)}</strong>
								</div>
								<div className="od-complaint-meta-item">
									<span className="od-info-label">Phương án đề xuất</span>
									<strong>
										{getComplaintResolutionLabel(complaint.requestedResolution)}
									</strong>
								</div>
								{complaint.resolutionType && (
									<div className="od-complaint-meta-item">
										<span className="od-info-label">Phương án giải quyết</span>
										<strong>
											{getComplaintResolutionLabel(complaint.resolutionType)}
										</strong>
									</div>
								)}
							</div>

							<div className="od-complaint-desc-box">
								<span className="od-info-label">Mô tả vấn đề của bạn</span>
								<p className="od-complaint-desc">{complaint.description}</p>
							</div>

							{complaintImages.length > 0 && (
								<div className="od-complaint-media-block">
									<span className="od-info-label">
										Minh chứng đã gửi ({complaintImages.length} ảnh
										{complaint.video ? ', 1 video' : ''})
									</span>
									<div className="od-complaint-thumbs">
										{complaintImages.slice(0, 4).map((imgUrl, idx) => (
											<button
												type="button"
												key={`${imgUrl}-${idx}`}
												className="od-complaint-thumb-btn"
												onClick={() => setShowComplaintModal(true)}
												title="Xem chi tiết minh chứng"
											>
												<img src={imgUrl} alt={`Minh chứng ${idx + 1}`} />
											</button>
										))}
										{complaintImages.length > 4 && (
											<button
												type="button"
												className="od-complaint-thumb-more"
												onClick={() => setShowComplaintModal(true)}
											>
												+{complaintImages.length - 4}
											</button>
										)}
									</div>
								</div>
							)}

							{complaint.adminReply && (
								<div
									className={`od-complaint-reply-box od-complaint-reply-box--${complaintMeta.badgeClass}`}
								>
									<span className="od-complaint-reply-label">
										Phản hồi từ StoryVerse:
									</span>
									<p>{complaint.adminReply}</p>
								</div>
							)}
						</div>

						<div className="od-complaint-card-footer">
							<span className="od-complaint-time">
								Gửi lúc {formatDate(complaint.createdAt)}
								{complaint.resolvedAt
									? ` · Cập nhật kết quả ${formatDate(complaint.resolvedAt)}`
									: ''}
							</span>
							<button
								type="button"
								className="od-btn od-btn--complaint-active"
								onClick={() => setShowComplaintModal(true)}
							>
								<MessageSquareWarning size={16} />
								Xem chi tiết khiếu nại
							</button>
						</div>
					</motion.section>
				) : (
					canFileComplaint && (
						<div className="od-bottom-actions">
							<div className="od-bottom-actions-note">
								<strong>Có vấn đề với sản phẩm nhận được?</strong> Bạn có thể gửi
								yêu cầu khiếu nại kèm ảnh/video minh chứng để StoryVerse xác minh và
								hỗ trợ đổi bù hoặc hoàn tiền.
							</div>
							<button
								type="button"
								className="od-btn od-btn--complaint"
								onClick={() => setShowComplaintModal(true)}
							>
								<MessageSquareWarning size={17} />
								Gửi khiếu nại
							</button>
						</div>
					)
				)}
			</div>

			{/* Confirm Receive Modal */}
			<AnimatePresence>
				{showReceiveModal && (
					<motion.div
						className="od-modal-backdrop"
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						onClick={() => {
							if (!submittingReceive) setShowReceiveModal(false);
						}}
					>
						<motion.div
							className="od-modal"
							role="dialog"
							aria-modal="true"
							aria-labelledby="od-confirm-receive-title"
							initial={{ opacity: 0, scale: 0.95, y: 12 }}
							animate={{ opacity: 1, scale: 1, y: 0 }}
							exit={{ opacity: 0, scale: 0.95, y: 12 }}
							transition={{ duration: 0.2, ease: EASE_STANDARD }}
							onClick={(e) => e.stopPropagation()}
						>
							<div className="od-modal-icon">
								<PackageCheck size={26} />
							</div>
							<h2 id="od-confirm-receive-title" className="od-modal-title">
								Xác nhận đã nhận hàng?
							</h2>
							<p className="od-modal-desc">
								Bạn xác nhận đã nhận đủ sản phẩm và hàng nguyên vẹn cho đơn{' '}
								<strong>{displayCode}</strong>? Sau khi xác nhận, đơn hàng sẽ
								chuyển sang trạng thái <strong>Hoàn thành</strong>.
							</p>
							<div className="od-modal-actions">
								<button
									type="button"
									className="od-btn od-btn--ghost"
									onClick={() => setShowReceiveModal(false)}
									disabled={submittingReceive}
								>
									Chưa, để sau
								</button>
								<button
									type="button"
									className="od-btn od-btn--receive"
									onClick={handleConfirmReceive}
									disabled={submittingReceive}
								>
									{submittingReceive ? 'Đang xác nhận...' : 'Xác nhận đã nhận'}
								</button>
							</div>
						</motion.div>
					</motion.div>
				)}
			</AnimatePresence>

			<ComplaintModal
				isOpen={showComplaintModal}
				onClose={() => setShowComplaintModal(false)}
				orderId={order.id}
				orderCode={displayCode}
				token={token || ''}
				existingData={complaint}
				onSuccess={fetchOrderData}
			/>

			{selectedItem && (
				<ReviewModal
					isOpen={showReviewModal}
					onClose={() => {
						setShowReviewModal(false);
						setSelectedItem(null);
					}}
					orderId={order.id}
					item={selectedItem}
					token={token || ''}
					onSuccess={() => {
						setOrder((prev) => {
							if (!prev) return null;
							return {
								...prev,
								items: prev.items.map((it) =>
									it.id === selectedItem.id ? { ...it, isReviewed: 1 } : it,
								),
							};
						});
						fetchOrderData();
					}}
				/>
			)}
		</div>
	);
};

export default OrderDetailPage;
