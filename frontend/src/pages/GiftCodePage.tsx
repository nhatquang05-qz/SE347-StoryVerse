import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
	Gift,
	Sparkles,
	Ticket,
	ClipboardPaste,
	X,
	Loader2,
	CheckCircle2,
	AlertCircle,
	TrendingUp,
	Tag,
	ArrowRight,
	LogIn,
	PartyPopper,
	Info,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import coinImg from '../assets/images/coin.avif';
import { formatCoinNumber } from '../utils/coinRechargeUtils';
import '../assets/styles/GiftCodePage.css';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
const MOTION_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface RedeemResponse {
	success: boolean;
	message?: string;
	level?: number;
	exp?: number;
	coinBalance?: number;
	levelUpOccurred?: boolean;
}

interface RedeemStatus {
	type: 'success' | 'error';
	msg: string;
	coinsEarned?: number;
	newLevel?: number;
	levelUpOccurred?: boolean;
}

const GiftCodePage: React.FC = () => {
	const [code, setCode] = useState('');
	const [status, setStatus] = useState<RedeemStatus | null>(null);
	const [isLoading, setIsLoading] = useState(false);
	const { currentUser, token, fetchUser } = useAuth();
	const navigate = useNavigate();

	const handlePaste = async () => {
		if (isLoading || !navigator.clipboard?.readText) return;
		try {
			const clipboardText = await navigator.clipboard.readText();
			if (clipboardText.trim()) {
				setCode(clipboardText.trim());
				setStatus(null);
			}
		} catch {
			// Trình duyệt không cấp quyền clipboard — bỏ qua nhẹ nhàng
		}
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!currentUser) {
			navigate('/login');
			return;
		}

		const trimmedCode = code.trim();
		if (isLoading || !trimmedCode) return;

		const previousBalance = currentUser.coinBalance ?? 0;

		setIsLoading(true);
		setStatus(null);

		try {
			const res = await fetch(`${API_URL}/giftcode/redeem`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify({ code: trimmedCode }),
			});

			const data: RedeemResponse = await res.json();

			if (res.ok && data.success) {
				const coinsEarned =
					typeof data.coinBalance === 'number'
						? Math.max(0, data.coinBalance - previousBalance)
						: 0;

				setStatus({
					type: 'success',
					msg: data.message || 'Đổi quà thành công!',
					coinsEarned,
					newLevel: data.level,
					levelUpOccurred: Boolean(data.levelUpOccurred),
				});
				setCode('');
				if (fetchUser) await fetchUser();
			} else {
				setStatus({
					type: 'error',
					msg: data.message || 'Có lỗi xảy ra. Vui lòng kiểm tra lại mã.',
				});
			}
		} catch {
			setStatus({ type: 'error', msg: 'Lỗi kết nối server. Vui lòng thử lại sau.' });
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="gcp-wrapper">
			<div className="gcp-overlay" aria-hidden="true" />
			<div className="gcp-glow gcp-glow--gold" aria-hidden="true" />
			<div className="gcp-glow gcp-glow--violet" aria-hidden="true" />

			<motion.div
				className="gcp-vault"
				initial={{ opacity: 0, y: 24, scale: 0.98 }}
				animate={{ opacity: 1, y: 0, scale: 1 }}
				transition={{ duration: 0.55, ease: MOTION_EASE }}
			>
				{/* Main Redemption Panel */}
				<section className="gcp-main-panel">
					<div className="gcp-emblem-wrap" aria-hidden="true">
						<div className="gcp-emblem-aura" />
						<span className="gcp-sparkle gcp-sparkle--1" />
						<span className="gcp-sparkle gcp-sparkle--2" />
						<span className="gcp-sparkle gcp-sparkle--3" />
						<motion.div
							className="gcp-emblem-box"
							animate={{ y: [0, -5, 0] }}
							transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
						>
							<Gift size={34} strokeWidth={2.2} />
						</motion.div>
					</div>

					<div className="gcp-eyebrow">
						<Sparkles size={14} />
						<span>Rương Quà Tặng StoryVerse</span>
					</div>

					<h1 className="gcp-title">Nhập Giftcode</h1>
					<p className="gcp-subtitle">
						Nhập mã quà tặng sự kiện hoặc tri ân để mở khóa Xu, điểm EXP và Voucher ưu
						đãi vào tài khoản ngay lập tức.
					</p>

					{/* User Status Strip */}
					{currentUser ? (
						<div className="gcp-user-strip">
							<div className="gcp-user-meta">
								<span className="gcp-user-dot" aria-hidden="true" />
								<span className="gcp-user-name">
									{currentUser.fullName || currentUser.email}
								</span>
							</div>
							<div className="gcp-user-stats">
								<span className="gcp-stat-chip gcp-stat-chip--coin">
									<img src={coinImg} alt="" className="gcp-mini-coin" />
									{formatCoinNumber(currentUser.coinBalance ?? 0)} Xu
								</span>
								<span className="gcp-stat-chip gcp-stat-chip--level">
									Cấp {currentUser.level}
								</span>
							</div>
						</div>
					) : (
						<div className="gcp-guest-notice">
							<span>Bạn cần đăng nhập để nhận quà từ Giftcode.</span>
							<Link to="/login" className="gcp-guest-login-link">
								<LogIn size={15} />
								<span>Đăng nhập</span>
							</Link>
						</div>
					)}

					<form onSubmit={handleSubmit} className="gcp-form">
						<label htmlFor="gcp-code-input" className="gcp-sr-only">
							Mã quà tặng Giftcode
						</label>
						<div className="gcp-input-group">
							<Ticket size={20} className="gcp-input-icon" aria-hidden="true" />
							<input
								id="gcp-code-input"
								type="text"
								className="gcp-input"
								placeholder="Nhập mã quà tặng (VD: STORYVERSE)"
								value={code}
								onChange={(e) => {
									setCode(e.target.value);
									if (status?.type === 'error') setStatus(null);
								}}
								disabled={isLoading}
								autoComplete="off"
								spellCheck={false}
							/>
							{code ? (
								<button
									type="button"
									className="gcp-input-action"
									onClick={() => {
										setCode('');
										setStatus(null);
									}}
									aria-label="Xóa mã vừa nhập"
									disabled={isLoading}
								>
									<X size={16} />
								</button>
							) : (
								<button
									type="button"
									className="gcp-paste-btn"
									onClick={handlePaste}
									disabled={isLoading}
									title="Dán mã từ bộ nhớ tạm"
								>
									<ClipboardPaste size={15} />
									<span>Dán</span>
								</button>
							)}
						</div>

						<button
							type="submit"
							className="gcp-btn"
							disabled={isLoading || (Boolean(currentUser) && !code.trim())}
						>
							{isLoading ? (
								<>
									<Loader2 size={18} className="gcp-spin" />
									<span>Đang mở rương quà...</span>
								</>
							) : currentUser ? (
								<>
									<Sparkles size={18} />
									<span>Đổi Quà Ngay</span>
									<ArrowRight size={17} />
								</>
							) : (
								<>
									<LogIn size={18} />
									<span>Đăng Nhập Để Đổi Quà</span>
								</>
							)}
						</button>
					</form>

					{/* Animated Status Alert */}
					<AnimatePresence mode="wait">
						{status && (
							<motion.div
								key={`${status.type}-${status.msg}`}
								className={`gcp-alert gcp-alert--${status.type}`}
								initial={{ opacity: 0, y: 10, scale: 0.97 }}
								animate={{ opacity: 1, y: 0, scale: 1 }}
								exit={{ opacity: 0, y: -8, scale: 0.97 }}
								transition={{ duration: 0.3, ease: MOTION_EASE }}
								role="status"
							>
								<div className="gcp-alert-icon">
									{status.type === 'success' ? (
										<PartyPopper size={22} />
									) : (
										<AlertCircle size={20} />
									)}
								</div>
								<div className="gcp-alert-body">
									<div className="gcp-alert-msg">{status.msg}</div>
									{status.type === 'success' && (
										<div className="gcp-reward-badges">
											{status.coinsEarned !== undefined &&
												status.coinsEarned > 0 && (
													<span className="gcp-reward-badge gcp-reward-badge--coin">
														<CheckCircle2 size={13} />+
														{formatCoinNumber(status.coinsEarned)} Xu
													</span>
												)}
											{status.levelUpOccurred && status.newLevel && (
												<span className="gcp-reward-badge gcp-reward-badge--level">
													<TrendingUp size={13} />
													Lên Cấp {status.newLevel}!
												</span>
											)}
										</div>
									)}
								</div>
							</motion.div>
						)}
					</AnimatePresence>
				</section>

				{/* Rewards & Tips Side Panel */}
				<aside className="gcp-side-panel" aria-label="Thông tin phần quà Giftcode">
					<div className="gcp-side-block">
						<h2 className="gcp-side-heading">Phần quà có thể nhận</h2>
						<div className="gcp-reward-list">
							<div className="gcp-reward-item">
								<div className="gcp-reward-icon gcp-reward-icon--gold">
									<img src={coinImg} alt="" className="gcp-reward-coin-img" />
								</div>
								<div>
									<h3>Xu đọc truyện VIP</h3>
									<p>Cộng thẳng vào ví để mở khóa các chương truyện mới nhất.</p>
								</div>
							</div>

							<div className="gcp-reward-item">
								<div className="gcp-reward-icon gcp-reward-icon--indigo">
									<TrendingUp size={18} />
								</div>
								<div>
									<h3>Điểm kinh nghiệm EXP</h3>
									<p>Tăng tốc độ thăng cấp và mở khóa danh hiệu thành viên.</p>
								</div>
							</div>

							<div className="gcp-reward-item">
								<div className="gcp-reward-icon gcp-reward-icon--rose">
									<Tag size={18} />
								</div>
								<div>
									<h3>Voucher giảm giá</h3>
									<p>Áp dụng ưu đãi trực tiếp khi đặt mua truyện giấy.</p>
								</div>
							</div>
						</div>
					</div>

					<div className="gcp-tips-box">
						<div className="gcp-tips-title">
							<Info size={15} />
							<span>Lưu ý khi nhập mã</span>
						</div>
						<ul className="gcp-tips-list">
							<li>Mỗi tài khoản chỉ sử dụng được một lần cho mỗi mã.</li>
							<li>Mã quà tặng có thể giới hạn thời gian hoặc số lượt đổi.</li>
							<li>Theo dõi sự kiện &amp; cộng đồng để săn thêm mã mới.</li>
						</ul>
					</div>

					<Link to="/recharge" className="gcp-recharge-link">
						<span>Muốn nạp thêm Xu ưu đãi?</span>
						<strong>
							Cửa Hàng Xu
							<ArrowRight size={15} />
						</strong>
					</Link>
				</aside>
			</motion.div>
		</div>
	);
};

export default GiftCodePage;
