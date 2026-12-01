import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
	ArrowLeft,
	Ban,
	CheckCircle2,
	Home,
	Loader2,
	ReceiptText,
	ShoppingCart,
	Wallet,
	XCircle,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import RechargeSuccessPopup from '../components/popups/RechargeSuccessPopup';
import { formatVndPrice } from '../utils/coinRechargeUtils';
import '../assets/styles/PaymentReturnPage.css';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
const MOTION_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

type PaymentStatus = 'processing' | 'success' | 'cancelled' | 'error';
type PaymentType = 'RECHARGE' | 'PURCHASE' | null;

interface VnpayReturnResponse {
	status: 'success' | 'error';
	type?: 'RECHARGE' | 'PURCHASE';
	responseCode?: string;
	orderId?: string;
	message?: string;
	data?: {
		amount?: number;
		newBalance?: number;
		level?: number;
		levelUpOccurred?: boolean;
		orderId?: string;
	};
}

const inferPaymentType = (params: Record<string, string>): PaymentType => {
	const txnRef = (params.vnp_TxnRef || '').toUpperCase();
	const orderInfo = (params.vnp_OrderInfo || '').replace(/\+/g, ' ');
	if (txnRef.startsWith('RC') || /^Nap xu goi/i.test(orderInfo)) {
		return 'RECHARGE';
	}
	if (txnRef.startsWith('SV') || /^Thanh toan don hang/i.test(orderInfo)) {
		return 'PURCHASE';
	}
	return null;
};

const PaymentReturnPage: React.FC = () => {
	const [searchParams] = useSearchParams();
	const navigate = useNavigate();
	const { fetchUser, showLevelUpPopup } = useAuth();
	const { clearCart } = useCart();

	const initialParams = useMemo(
		() => Object.fromEntries(searchParams.entries()),
		[searchParams],
	);

	const [status, setStatus] = useState<PaymentStatus>('processing');
	const [paymentType, setPaymentType] = useState<PaymentType>(() =>
		inferPaymentType(initialParams),
	);
	const [message, setMessage] = useState('Đang xác thực kết quả giao dịch từ cổng thanh toán...');
	const [rechargeInfo, setRechargeInfo] = useState({ amount: 0, newBalance: 0 });
	const [showRechargePopup, setShowRechargePopup] = useState(false);

	const hasVerifiedRef = useRef(false);

	const transactionCode = initialParams.vnp_TxnRef || '';
	const parsedAmount = useMemo(() => {
		const raw = Number(initialParams.vnp_Amount);
		return Number.isFinite(raw) && raw > 0 ? raw / 100 : null;
	}, [initialParams.vnp_Amount]);

	useEffect(() => {
		if (hasVerifiedRef.current) return;
		hasVerifiedRef.current = true;

		let redirectTimer: number | undefined;

		const verifyPayment = async () => {
			try {
				const response = await fetch(`${API_URL}/payment/vnpay_return`, {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify(initialParams),
				});

				const data: VnpayReturnResponse = await response.json();

				if (data.type) {
					setPaymentType(data.type);
				}

				if (data.status === 'success') {
					setStatus('success');
					if (data.type === 'RECHARGE') {
						setMessage('Nạp xu thành công! Số dư tài khoản của bạn đã được cập nhật.');
						setRechargeInfo({
							amount: data.data?.amount ?? 0,
							newBalance: data.data?.newBalance ?? 0,
						});
						setShowRechargePopup(true);

						await fetchUser();
						if (data.data?.levelUpOccurred && data.data.level !== undefined) {
							showLevelUpPopup(data.data.level);
						}
					} else if (data.type === 'PURCHASE') {
						setMessage('Thanh toán đơn hàng thành công. Đang chuyển hướng...');
						clearCart();
						if (data.data?.orderId) {
							redirectTimer = window.setTimeout(() => {
								navigate(`/order-success/${data.data?.orderId}`);
							}, 2000);
						}
					}
				} else {
					const code = data.responseCode || initialParams.vnp_ResponseCode;
					const isCancelled = code === '24';
					setStatus(isCancelled ? 'cancelled' : 'error');
					setMessage(
						data.message ||
							(isCancelled
								? 'Bạn đã hủy giao dịch trên cổng thanh toán VNPay.'
								: 'Giao dịch không thành công. Vui lòng thử lại.'),
					);
				}
			} catch (error) {
				console.error(error);
				setStatus('error');
				setMessage('Không thể kết nối đến máy chủ để xác thực giao dịch.');
			}
		};

		verifyPayment();

		return () => {
			if (redirectTimer !== undefined) {
				window.clearTimeout(redirectTimer);
			}
		};
	}, [clearCart, fetchUser, initialParams, navigate, showLevelUpPopup]);

	const handleCloseRechargePopup = () => {
		setShowRechargePopup(false);
		navigate('/recharge');
	};

	const headingMap: Record<PaymentStatus, string> = {
		processing: 'Đang xử lý giao dịch',
		success: 'Thanh toán thành công',
		cancelled: 'Đã hủy thanh toán',
		error: 'Thanh toán không thành công',
	};

	const statusLabelMap: Record<PaymentStatus, string> = {
		processing: 'Đang xác thực',
		success: 'Thành công',
		cancelled: 'Đã hủy',
		error: 'Thất bại',
	};

	const isFailedOrCancelled = status === 'error' || status === 'cancelled';

	const renderIcon = () => {
		if (status === 'processing') return <Loader2 size={26} className="pr-spin" />;
		if (status === 'success') return <CheckCircle2 size={26} />;
		if (status === 'cancelled') return <Ban size={26} />;
		return <XCircle size={26} />;
	};

	const renderNote = () => {
		if (!isFailedOrCancelled) return null;
		if (paymentType === 'RECHARGE') {
			return (
				<p className="pr-note">
					Giao dịch nạp xu chưa được hoàn tất và tài khoản của bạn không bị trừ tiền. Bạn
					có thể quay lại trang nạp xu để chọn gói khác hoặc thử lại.
				</p>
			);
		}
		if (paymentType === 'PURCHASE') {
			return (
				<p className="pr-note">
					Số lượng sản phẩm trong đơn hàng chưa thanh toán đã được tự động hoàn lại kho.
				</p>
			);
		}
		return null;
	};

	const renderActions = () => {
		if (!isFailedOrCancelled) return null;

		if (paymentType === 'RECHARGE') {
			return (
				<div className="pr-actions">
					<button
						type="button"
						onClick={() => navigate('/recharge')}
						className="pr-btn pr-btn--primary"
					>
						<Wallet size={17} />
						Quay lại trang nạp xu
					</button>
					<button
						type="button"
						onClick={() => navigate('/')}
						className="pr-btn pr-btn--secondary"
					>
						<Home size={17} />
						Về trang chủ
					</button>
				</div>
			);
		}

		if (paymentType === 'PURCHASE') {
			return (
				<div className="pr-actions">
					<button
						type="button"
						onClick={() => navigate('/cart')}
						className="pr-btn pr-btn--primary"
					>
						<ShoppingCart size={17} />
						Quay lại giỏ hàng
					</button>
					<button
						type="button"
						onClick={() => navigate('/orders')}
						className="pr-btn pr-btn--secondary"
					>
						<ReceiptText size={17} />
						Xem đơn hàng
					</button>
				</div>
			);
		}

		return (
			<div className="pr-actions">
				<button
					type="button"
					onClick={() => navigate('/')}
					className="pr-btn pr-btn--primary"
				>
					<ArrowLeft size={17} />
					Về trang chủ
				</button>
				<button
					type="button"
					onClick={() => navigate('/recharge')}
					className="pr-btn pr-btn--secondary"
				>
					<Wallet size={17} />
					Trang nạp xu
				</button>
			</div>
		);
	};

	const hasDetails = Boolean(transactionCode || parsedAmount || paymentType);

	return (
		<div className="pr-page">
			<motion.div
				className="pr-card"
				initial={{ opacity: 0, y: 10 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.28, ease: MOTION_EASE }}
			>
				<div className={`pr-icon-wrap pr-icon-wrap--${status}`} aria-hidden="true">
					{renderIcon()}
				</div>

				<h1 className="pr-title">{headingMap[status]}</h1>
				<p className="pr-message">{message}</p>

				{hasDetails && (
					<div className="pr-details">
						{paymentType && (
							<div className="pr-detail-row">
								<span className="pr-detail-label">Loại giao dịch</span>
								<span className="pr-detail-value">
									{paymentType === 'RECHARGE' ? 'Nạp Xu' : 'Thanh toán đơn hàng'}
								</span>
							</div>
						)}
						{transactionCode && (
							<div className="pr-detail-row">
								<span className="pr-detail-label">Mã giao dịch</span>
								<span className="pr-detail-value pr-detail-value--mono">
									{transactionCode}
								</span>
							</div>
						)}
						{parsedAmount !== null && (
							<div className="pr-detail-row">
								<span className="pr-detail-label">Số tiền</span>
								<span className="pr-detail-value">
									{formatVndPrice(parsedAmount)}
								</span>
							</div>
						)}
						<div className="pr-detail-row">
							<span className="pr-detail-label">Trạng thái</span>
							<span className="pr-detail-value">{statusLabelMap[status]}</span>
						</div>
					</div>
				)}

				{renderNote()}
				{renderActions()}
			</motion.div>

			<RechargeSuccessPopup
				isOpen={showRechargePopup}
				onClose={handleCloseRechargePopup}
				amount={rechargeInfo.amount}
				newBalance={rechargeInfo.newBalance}
			/>
		</div>
	);
};

export default PaymentReturnPage;
