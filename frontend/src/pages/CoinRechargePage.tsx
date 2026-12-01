import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
	History,
	X,
	Loader2,
	Sparkles,
	Crown,
	Flame,
	ShieldCheck,
	Zap,
	Gift,
	ArrowRight,
	Check,
	Lock,
	TrendingUp,
	LogIn,
	Wallet,
	BookOpen,
	MessageSquareWarning,
	PlusCircle,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import coinImg from '../assets/images/coin.avif';
import { isTrustedPaymentUrl } from '../utils/validationUtils';
import {
	type RechargePack,
	type EnrichedRechargePack,
	enrichRechargePacks,
	getDefaultSelectedPackId,
	formatCoinNumber,
	formatVndPrice,
} from '../utils/coinRechargeUtils';
import RechargeComplaintModal, {
	type RechargeTransactionTarget,
} from '../components/popups/RechargeComplaintModal';
import type { ComplaintRecord } from '../types/complaintTypes';
import { getComplaintReasonLabel, getComplaintStatusMeta } from '../utils/complaintUtils';
import '../assets/styles/CoinRechargePage.css';
import '../assets/styles/TransactionHistory.css';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
const MOTION_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface Transaction {
	id: number;
	orderId: string;
	transactionCode?: string;
	amount: number;
	status: string;
	type: 'RECHARGE' | 'PURCHASE';
	description: string;
	createdAt: string;
}

const CoinVisualCluster: React.FC<{ stackCount: number; tier: EnrichedRechargePack['tier'] }> = ({
	stackCount,
	tier,
}) => {
	const sideCount = Math.min(2, Math.max(0, stackCount - 1));

	return (
		<div className={`cr-coin-stage cr-coin-stage--${tier}`} aria-hidden="true">
			<div className="cr-coin-aura" />
			<span className="cr-sparkle cr-sparkle--1" />
			<span className="cr-sparkle cr-sparkle--2" />
			{stackCount >= 3 && <span className="cr-sparkle cr-sparkle--3" />}

			{sideCount >= 1 && (
				<img
					src={coinImg}
					alt=""
					className="cr-coin-img cr-coin-img--left"
					loading="lazy"
				/>
			)}
			{sideCount >= 2 && (
				<img
					src={coinImg}
					alt=""
					className="cr-coin-img cr-coin-img--right"
					loading="lazy"
				/>
			)}
			<img src={coinImg} alt="" className="cr-coin-img cr-coin-img--main" />
		</div>
	);
};

const CoinRechargePage: React.FC = () => {
	const { currentUser, token } = useAuth();
	const { showToast } = useToast();

	const [isProcessing, setIsProcessing] = useState(false);
	const [processingPackId, setProcessingPackId] = useState<number | null>(null);
	const [activePackId, setActivePackId] = useState<number | null>(null);
	const [showHistory, setShowHistory] = useState(false);

	const [rechargePacks, setRechargePacks] = useState<RechargePack[]>([]);
	const [isLoadingPacks, setIsLoadingPacks] = useState(true);

	const [history, setHistory] = useState<Transaction[]>([]);
	const [loadingHistory, setLoadingHistory] = useState(false);
	const [historyTab, setHistoryTab] = useState<'history' | 'complaints'>('history');
	const [myComplaints, setMyComplaints] = useState<ComplaintRecord[]>([]);
	const [loadingComplaints, setLoadingComplaints] = useState(false);
	const [complaintModalOpen, setComplaintModalOpen] = useState(false);
	const [complaintTargetTx, setComplaintTargetTx] = useState<RechargeTransactionTarget | null>(
		null,
	);
	const [viewingComplaint, setViewingComplaint] = useState<ComplaintRecord | null>(null);

	const enrichedPacks = useMemo(() => enrichRechargePacks(rechargePacks), [rechargePacks]);

	const complaintsByTxId = useMemo(() => {
		const map = new Map<number, ComplaintRecord>();
		for (const cmp of myComplaints) {
			if (cmp.transactionId) {
				map.set(Number(cmp.transactionId), cmp);
			}
		}
		return map;
	}, [myComplaints]);

	const fetchMyComplaints = useCallback(async () => {
		if (!token) return;
		setLoadingComplaints(true);
		try {
			const res = await fetch(`${API_URL}/complaints/recharge/my`, {
				headers: { Authorization: `Bearer ${token}` },
			});
			if (res.ok) {
				const data = (await res.json()) as { complaints?: ComplaintRecord[] };
				setMyComplaints(Array.isArray(data.complaints) ? data.complaints : []);
			}
		} catch (error) {
			console.error('Lỗi tải khiếu nại nạp xu:', error);
		} finally {
			setLoadingComplaints(false);
		}
	}, [token]);

	const openCreateRechargeComplaint = (tx: RechargeTransactionTarget | null = null) => {
		if (!currentUser || !token) {
			showToast('Vui lòng đăng nhập để gửi khiếu nại nạp xu.', 'warning');
			return;
		}
		setViewingComplaint(null);
		setComplaintTargetTx(tx);
		setComplaintModalOpen(true);
	};

	const openViewRechargeComplaint = (complaint: ComplaintRecord) => {
		setComplaintTargetTx(null);
		setViewingComplaint(complaint);
		setComplaintModalOpen(true);
	};

	const activePack = useMemo(
		() => enrichedPacks.find((p) => p.id === activePackId) ?? enrichedPacks[0] ?? null,
		[enrichedPacks, activePackId],
	);

	useEffect(() => {
		const fetchPacks = async () => {
			try {
				const response = await fetch(`${API_URL}/packs/public`);
				if (response.ok) {
					const data: RechargePack[] = await response.json();
					setRechargePacks(data);
					const enriched = enrichRechargePacks(data);
					setActivePackId(getDefaultSelectedPackId(enriched));
				}
			} catch (error) {
				console.error('Failed to fetch packs', error);
			} finally {
				setIsLoadingPacks(false);
			}
		};

		fetchPacks();
	}, []);

	useEffect(() => {
		const fetchHistory = async () => {
			if (!token || !showHistory) return;

			setLoadingHistory(true);
			try {
				const response = await fetch(`${API_URL}/users/history`, {
					headers: { Authorization: `Bearer ${token}` },
				});
				if (response.ok) {
					const data: Transaction[] = await response.json();
					const rechargeOnly = data.filter((t) =>
						['RECHARGE', 'DEPOSIT'].includes(String(t.type || '').toUpperCase()),
					);
					setHistory(rechargeOnly);
				}
			} catch (error) {
				console.error('Lỗi tải lịch sử:', error);
			} finally {
				setLoadingHistory(false);
			}
		};
		fetchHistory();
		if (token && showHistory) {
			void fetchMyComplaints();
		}
	}, [token, showHistory, fetchMyComplaints]);

	useEffect(() => {
		if (token) {
			void fetchMyComplaints();
		} else {
			setMyComplaints([]);
		}
	}, [token, fetchMyComplaints]);

	useEffect(() => {
		if (!showHistory) return;
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				setShowHistory(false);
			}
		};
		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [showHistory]);

	const handleRecharge = async (packId: number) => {
		if (!currentUser) {
			showToast('Vui lòng đăng nhập để nạp xu.', 'warning');
			return;
		}

		if (!token) {
			showToast('Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.', 'error');
			return;
		}

		const pack = rechargePacks.find((p) => p.id === packId);
		if (!pack || isProcessing) return;

		setIsProcessing(true);
		setProcessingPackId(packId);
		setActivePackId(packId);

		try {
			const response = await fetch(`${API_URL}/payment/create_payment_url`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify({
					paymentType: 'RECHARGE',
					packId,
				}),
			});

			const data = await response.json();

			if (response.ok && data.paymentUrl) {
				if (!isTrustedPaymentUrl(data.paymentUrl)) {
					throw new Error('Đường dẫn thanh toán không hợp lệ.');
				}
				window.location.href = data.paymentUrl;
			} else if (response.status === 401) {
				showToast('Phiên đăng nhập hết hạn hoặc không hợp lệ.', 'error');
			} else {
				throw new Error(data.message || 'Không thể tạo giao dịch');
			}
		} catch (error: unknown) {
			console.error('Lỗi khi nạp xu:', error);
			const message =
				error instanceof Error
					? error.message
					: 'Khởi tạo thanh toán thất bại. Vui lòng thử lại.';
			showToast(message, 'error');
		} finally {
			setIsProcessing(false);
			setProcessingPackId(null);
		}
	};

	const formatDate = (dateString: string) => {
		return new Date(dateString).toLocaleDateString('vi-VN', {
			day: '2-digit',
			month: '2-digit',
			year: 'numeric',
			hour: '2-digit',
			minute: '2-digit',
		});
	};

	const currentBalance = currentUser?.coinBalance ?? 0;
	const projectedBalance = activePack ? currentBalance + activePack.totalCoins : currentBalance;

	return (
		<div className="cr-page">
			<div className="cr-ambient-bg" aria-hidden="true">
				<div className="cr-ambient-orb cr-ambient-orb--gold" />
				<div className="cr-ambient-orb cr-ambient-orb--indigo" />
			</div>

			<div className="cr-container">
				{/* Hero Vault Banner */}
				<motion.section
					className="cr-hero-vault"
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.55, ease: MOTION_EASE }}
				>
					<div className="cr-hero-glow" aria-hidden="true" />
					<div className="cr-hero-copy">
						<div className="cr-eyebrow">
							<Sparkles size={15} />
							<span>Kho Báu Xu StoryVerse</span>
						</div>
						<h1 className="cr-hero-title">
							Nạp Xu Siêu Tốc,{' '}
							<span className="cr-hero-highlight">Mở Khóa Mọi Chương VIP</span>
						</h1>
						<p className="cr-hero-subtitle">
							Nhận thêm Xu thưởng cực hời cho các gói lớn, tích lũy điểm EXP tăng cấp
							và trải nghiệm đọc truyện không giới hạn.
						</p>

						<div className="cr-hero-perks">
							<span className="cr-perk-pill">
								<Zap size={14} />
								Cộng Xu tự động 24/7
							</span>
							<span className="cr-perk-pill">
								<Gift size={14} />
								Tặng kèm Bonus &amp; EXP
							</span>
							<span className="cr-perk-pill">
								<ShieldCheck size={14} />
								Bảo mật chuẩn VNPay
							</span>
						</div>
					</div>

					{/* Wallet / Auth Card */}
					<div className="cr-wallet-card">
						{currentUser ? (
							<>
								<div className="cr-wallet-top">
									<span className="cr-wallet-label">
										<Wallet size={15} />
										Số dư ví của bạn
									</span>
									<span className="cr-level-badge">Cấp {currentUser.level}</span>
								</div>

								<div className="cr-wallet-balance-row">
									<div className="cr-wallet-coin-wrap">
										<img
											src={coinImg}
											alt="Xu"
											className="cr-wallet-coin-icon"
										/>
									</div>
									<div className="cr-wallet-number-group">
										<span className="cr-wallet-amount">
											{formatCoinNumber(currentBalance)}
										</span>
										<span className="cr-wallet-unit">Xu</span>
									</div>
								</div>

								{activePack && (
									<div className="cr-wallet-preview">
										<span>Sau khi nạp gói đang chọn:</span>
										<strong>
											{formatCoinNumber(projectedBalance)} Xu
											<span className="cr-wallet-delta">
												(+{formatCoinNumber(activePack.totalCoins)})
											</span>
										</strong>
									</div>
								)}

								<div className="cr-wallet-actions">
									<button
										type="button"
										className="cr-history-btn"
										onClick={() => {
											setHistoryTab('history');
											setShowHistory(true);
										}}
									>
										<History size={16} />
										<span>Lịch sử nạp xu</span>
									</button>
									<button
										type="button"
										className="cr-history-btn cr-complaint-btn"
										onClick={() => {
											setHistoryTab('complaints');
											setShowHistory(true);
										}}
									>
										<MessageSquareWarning size={16} />
										<span>
											Khiếu nại nạp xu
											{myComplaints.length > 0
												? ` (${myComplaints.length})`
												: ''}
										</span>
									</button>
								</div>
							</>
						) : (
							<div className="cr-wallet-guest">
								<div className="cr-wallet-coin-wrap">
									<img src={coinImg} alt="Xu" className="cr-wallet-coin-icon" />
								</div>
								<h3>Đăng nhập để nạp Xu</h3>
								<p>
									Đăng nhập tài khoản StoryVerse để lưu số dư Xu, nhận Xu thưởng
									và tích lũy EXP.
								</p>
								<Link to="/login" className="cr-login-cta">
									<LogIn size={17} />
									<span>Đăng Nhập Ngay</span>
								</Link>
							</div>
						)}
					</div>
				</motion.section>

				{/* Packs Grid Section */}
				<section className="cr-packs-section" aria-labelledby="cr-packs-heading">
					<div className="cr-section-header">
						<div>
							<h2 id="cr-packs-heading" className="cr-section-title">
								Chọn Gói Xu Ưu Đãi
							</h2>
							<p className="cr-section-desc">
								Gói càng cao, tỷ lệ Xu tặng thêm càng lớn — tiết kiệm hơn khi nạp
								nhiều.
							</p>
						</div>
						<div className="cr-payment-badge">
							<Lock size={14} />
							<span>Cổng thanh toán VNPay</span>
						</div>
					</div>

					{isLoadingPacks ? (
						<div className="cr-packs-grid" aria-busy="true">
							{Array.from({ length: 6 }).map((_, idx) => (
								<div key={idx} className="cr-pack-skeleton">
									<div className="cr-skel-circle" />
									<div className="cr-skel-line cr-skel-line--lg" />
									<div className="cr-skel-line cr-skel-line--sm" />
									<div className="cr-skel-btn" />
								</div>
							))}
						</div>
					) : enrichedPacks.length === 0 ? (
						<div className="cr-empty-packs">
							<Sparkles size={32} />
							<p>Hiện chưa có gói nạp xu nào khả dụng. Vui lòng quay lại sau.</p>
						</div>
					) : (
						<div
							className="cr-packs-grid"
							role="radiogroup"
							aria-label="Danh sách gói nạp xu"
						>
							{enrichedPacks.map((pack, index) => {
								const isSelected = activePack?.id === pack.id;
								const isThisProcessing =
									isProcessing && processingPackId === pack.id;

								return (
									<motion.div
										key={pack.id}
										role="radio"
										aria-checked={isSelected}
										tabIndex={0}
										className={`cr-pack-card cr-pack-card--${pack.tier} ${
											isSelected ? 'is-selected' : ''
										}`}
										initial={{ opacity: 0, y: 24 }}
										animate={{ opacity: 1, y: 0 }}
										transition={{
											duration: 0.45,
											delay: index * 0.06,
											ease: MOTION_EASE,
										}}
										whileHover={{ y: -6 }}
										onClick={() => setActivePackId(pack.id)}
										onKeyDown={(event) => {
											if (event.key === 'Enter' || event.key === ' ') {
												event.preventDefault();
												setActivePackId(pack.id);
											}
										}}
									>
										<div className="cr-card-shimmer" aria-hidden="true" />

										{/* Tier Ribbon Badge */}
										{pack.badgeLabel && (
											<div
												className={`cr-tier-badge cr-tier-badge--${pack.tier}`}
											>
												{pack.tier === 'best-value' && <Crown size={13} />}
												{pack.tier === 'popular' && <Flame size={13} />}
												{pack.tier === 'starter' && <Sparkles size={13} />}
												<span>{pack.badgeLabel}</span>
											</div>
										)}

										{/* Selected Checkmark */}
										<span
											className={`cr-select-indicator ${
												isSelected ? 'is-visible' : ''
											}`}
											aria-hidden="true"
										>
											<Check size={14} strokeWidth={3} />
										</span>

										<div className="cr-pack-body">
											<CoinVisualCluster
												stackCount={pack.coinStackCount}
												tier={pack.tier}
											/>

											<div className="cr-pack-coins-row">
												<span className="cr-pack-coins">
													{formatCoinNumber(pack.coins)}
												</span>
												<span className="cr-pack-coins-unit">Xu</span>
											</div>

											{pack.bonus > 0 ? (
												<div className="cr-bonus-pill">
													<Gift size={13} />
													<span>
														+{formatCoinNumber(pack.bonus)} Xu thưởng
													</span>
													{pack.bonusPercent > 0 && (
														<span className="cr-bonus-pct">
															+{pack.bonusPercent}%
														</span>
													)}
												</div>
											) : (
												<div className="cr-bonus-placeholder">
													<span>Gói trải nghiệm nhanh</span>
												</div>
											)}

											<div className="cr-pack-meta">
												<span className="cr-total-receive">
													Tổng nhận:{' '}
													<strong>
														{formatCoinNumber(pack.totalCoins)} Xu
													</strong>
												</span>
												<span className="cr-unit-rate">
													~{formatCoinNumber(pack.pricePerCoin)}đ / Xu
													{pack.savingsPercent > 0 && (
														<em className="cr-savings-tag">
															Tiết kiệm {pack.savingsPercent}%
														</em>
													)}
												</span>
											</div>
										</div>

										<div className="cr-pack-footer">
											<div className="cr-pack-price">
												{formatVndPrice(pack.price)}
											</div>
											<button
												type="button"
												className={`cr-buy-btn cr-buy-btn--${pack.tier}`}
												onClick={(event) => {
													event.stopPropagation();
													handleRecharge(pack.id);
												}}
												disabled={isProcessing}
											>
												{isThisProcessing ? (
													<>
														<Loader2
															className="cr-spin"
															size={17}
														/>
														<span>Đang chuyển VNPay...</span>
													</>
												) : (
													<>
														<span>Nạp Ngay</span>
														<ArrowRight size={16} />
													</>
												)}
											</button>
										</div>
									</motion.div>
								);
							})}
						</div>
					)}
				</section>

				{/* Sticky / Prominent Checkout Summary Bar */}
				<AnimatePresence>
					{activePack && !isLoadingPacks && (
						<motion.section
							className="cr-checkout-bar"
							initial={{ opacity: 0, y: 18 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: 18 }}
							transition={{ duration: 0.4, ease: MOTION_EASE }}
							aria-label="Tóm tắt gói đang chọn"
						>
							<div className="cr-checkout-info">
								<div className="cr-checkout-coin-badge">
									<img src={coinImg} alt="" className="cr-checkout-coin-img" />
								</div>
								<div className="cr-checkout-details">
									<div className="cr-checkout-headline">
										<span>Đang chọn gói</span>
										<strong>
											{formatCoinNumber(activePack.totalCoins)} Xu
										</strong>
										{activePack.bonus > 0 && (
											<span className="cr-checkout-bonus-chip">
												Gồm +{formatCoinNumber(activePack.bonus)} Xu thưởng
											</span>
										)}
									</div>
									<div className="cr-checkout-subline">
										{currentUser ? (
											<span>
												Số dư sau nạp:{' '}
												<strong>
													{formatCoinNumber(projectedBalance)} Xu
												</strong>{' '}
												• Cộng thêm EXP lên cấp
											</span>
										) : (
											<span>
												Đăng nhập để hoàn tất nạp gói này và nhận Xu tức thì
											</span>
										)}
									</div>
								</div>
							</div>

							<div className="cr-checkout-actions">
								<div className="cr-checkout-price-box">
									<span className="cr-checkout-price-label">Thành tiền</span>
									<strong className="cr-checkout-price-value">
										{formatVndPrice(activePack.price)}
									</strong>
								</div>
								{currentUser ? (
									<button
										type="button"
										className="cr-checkout-cta"
										onClick={() => handleRecharge(activePack.id)}
										disabled={isProcessing}
									>
										{isProcessing && processingPackId === activePack.id ? (
											<>
												<Loader2 className="cr-spin" size={18} />
												<span>Đang xử lý...</span>
											</>
										) : (
											<>
												<Zap size={18} />
												<span>Thanh Toán Ngay</span>
												<ArrowRight size={17} />
											</>
										)}
									</button>
								) : (
									<Link to="/login" className="cr-checkout-cta">
										<LogIn size={18} />
										<span>Đăng Nhập Để Nạp</span>
									</Link>
								)}
							</div>
						</motion.section>
					)}
				</AnimatePresence>

				{/* Benefits / Trust Strip */}
				<section className="cr-benefits-strip" aria-label="Quyền lợi khi nạp xu">
					<div className="cr-benefit-item">
						<div className="cr-benefit-icon cr-benefit-icon--gold">
							<BookOpen size={20} />
						</div>
						<div>
							<h3>Mở khóa chương VIP tức thì</h3>
							<p>
								Đọc trước các chương truyện độc quyền và ủng hộ trực tiếp đội ngũ
								sáng tạo trên StoryVerse.
							</p>
						</div>
					</div>

					<div className="cr-benefit-item">
						<div className="cr-benefit-icon cr-benefit-icon--indigo">
							<TrendingUp size={20} />
						</div>
						<div>
							<h3>Tích lũy EXP thăng cấp</h3>
							<p>
								Mỗi Xu nạp thành công đều được quy đổi điểm kinh nghiệm giúp nâng
								cấp danh hiệu thành viên.
							</p>
						</div>
					</div>

					<div className="cr-benefit-item">
						<div className="cr-benefit-icon cr-benefit-icon--emerald">
							<ShieldCheck size={20} />
						</div>
						<div>
							<h3>An toàn tuyệt đối qua VNPay</h3>
							<p>
								Giao dịch được mã hóa chuẩn ngân hàng và cộng Xu tự động vào tài
								khoản ngay sau khi hoàn tất.
							</p>
						</div>
					</div>
				</section>

				<p className="cr-disclaimer">
					*Lưu ý: Vui lòng kiểm tra kỹ gói nạp trước khi thanh toán. Nếu cần hỗ trợ giao
					dịch, hãy liên hệ bộ phận CSKH kèm mã giao dịch trong mục Lịch sử nạp xu.
				</p>
			</div>

			{/* History Modal */}
			<AnimatePresence>
				{showHistory && (
					<motion.div
						className="cr-modal-overlay"
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						transition={{ duration: 0.22 }}
						onClick={() => setShowHistory(false)}
					>
						<motion.div
							className="cr-modal-container"
							initial={{ opacity: 0, y: 24, scale: 0.96 }}
							animate={{ opacity: 1, y: 0, scale: 1 }}
							exit={{ opacity: 0, y: 16, scale: 0.97 }}
							transition={{ duration: 0.3, ease: MOTION_EASE }}
							onClick={(event) => event.stopPropagation()}
						>
							<div className="cr-modal-header">
								<div className="cr-modal-title-wrap">
									<History size={20} className="cr-modal-title-icon" />
									<h3>Lịch Sử &amp; Hỗ Trợ Nạp Xu</h3>
								</div>
								<button
									type="button"
									className="cr-modal-close"
									onClick={() => setShowHistory(false)}
									aria-label="Đóng lịch sử nạp xu"
								>
									<X size={20} />
								</button>
							</div>

							<div className="cr-modal-tabs">
								<div className="cr-modal-tab-group" role="tablist">
									<button
										type="button"
										role="tab"
										aria-selected={historyTab === 'history'}
										className={`cr-modal-tab ${historyTab === 'history' ? 'is-active' : ''}`}
										onClick={() => setHistoryTab('history')}
									>
										<History size={15} />
										<span>Lịch sử giao dịch ({history.length})</span>
									</button>
									<button
										type="button"
										role="tab"
										aria-selected={historyTab === 'complaints'}
										className={`cr-modal-tab ${historyTab === 'complaints' ? 'is-active' : ''}`}
										onClick={() => setHistoryTab('complaints')}
									>
										<MessageSquareWarning size={15} />
										<span>Khiếu nại của tôi ({myComplaints.length})</span>
									</button>
								</div>
								<button
									type="button"
									className="cr-manual-complaint-btn"
									onClick={() => openCreateRechargeComplaint(null)}
								>
									<PlusCircle size={15} />
									<span>Báo lỗi giao dịch khác</span>
								</button>
							</div>

							<div className="cr-modal-body custom-scrollbar">
								{historyTab === 'history' ? (
									loadingHistory ? (
										<div className="cr-history-loading">
											<Loader2 className="cr-spin" size={26} />
											<span>Đang tải lịch sử giao dịch...</span>
										</div>
									) : history.length === 0 ? (
										<div className="cr-history-empty">
											<Wallet size={36} />
											<h4>Chưa có giao dịch nạp xu nào</h4>
											<p>
												Hãy chọn một gói Xu ưu đãi để bắt đầu hành trình
												đọc truyện VIP ngay hôm nay! Nếu đã thanh toán nhưng
												chưa thấy giao dịch, bạn có thể nhấn nút "Báo lỗi
												giao dịch khác" ở góc trên.
											</p>
											<button
												type="button"
												className="cr-history-empty-btn"
												onClick={() => setShowHistory(false)}
											>
												Chọn gói nạp ngay
											</button>
										</div>
									) : (
										<div className="transaction-table-wrapper">
											<table className="transaction-table">
												<thead>
													<tr>
														<th>Thời gian</th>
														<th>Mã GD</th>
														<th>Nội dung</th>
														<th style={{ textAlign: 'right' }}>
															Số tiền
														</th>
														<th style={{ textAlign: 'center' }}>
															Trạng thái
														</th>
														<th style={{ textAlign: 'center' }}>
															Hỗ trợ
														</th>
													</tr>
												</thead>
												<tbody>
													{history.map((item) => {
														const isSuccess = [
															'SUCCESS',
															'COMPLETED',
															'PAID',
														].includes(
															String(item.status || '').toUpperCase(),
														);
														const existingCmp = complaintsByTxId.get(
															item.id,
														);
														const cmpMeta = existingCmp
															? getComplaintStatusMeta(
																	existingCmp.status,
																)
															: null;
														return (
															<tr key={item.id}>
																<td>
																	{formatDate(item.createdAt)}
																</td>
																<td className="col-code">
																	{item.transactionCode ||
																		item.orderId}
																</td>
																<td className="col-desc">
																	{item.description}
																</td>
																<td
																	className={`col-amount ${isSuccess ? 'amount-plus' : 'amount-failed'}`}
																>
																	{isSuccess ? '+' : ''}
																	{formatVndPrice(item.amount)}
																</td>
																<td style={{ textAlign: 'center' }}>
																	<span
																		className={`transaction-badge ${isSuccess ? 'status-success' : 'status-failed'}`}
																	>
																		{isSuccess
																			? 'Thành công'
																			: 'Thất bại'}
																	</span>
																</td>
																<td style={{ textAlign: 'center' }}>
																	{existingCmp ? (
																		<button
																			type="button"
																			className={`cr-tx-cmp-btn cr-tx-cmp-btn--${cmpMeta?.badgeClass || 'pending'}`}
																			onClick={() =>
																				openViewRechargeComplaint(
																					existingCmp,
																				)
																			}
																		>
																			{cmpMeta?.shortLabel ||
																				'Xem khiếu nại'}
																		</button>
																	) : (
																		<button
																			type="button"
																			className="cr-tx-cmp-btn"
																			onClick={() =>
																				openCreateRechargeComplaint(
																					item,
																				)
																			}
																		>
																			Khiếu nại
																		</button>
																	)}
																</td>
															</tr>
														);
													})}
												</tbody>
											</table>
										</div>
									)
								) : loadingComplaints ? (
									<div className="cr-history-loading">
										<Loader2 className="cr-spin" size={26} />
										<span>Đang tải danh sách khiếu nại...</span>
									</div>
								) : myComplaints.length === 0 ? (
									<div className="cr-history-empty">
										<MessageSquareWarning size={36} />
										<h4>Bạn chưa có khiếu nại nạp xu nào</h4>
										<p>
											Nếu gặp sự cố đã trừ tiền nhưng chưa nhận được Xu hoặc
											cộng thiếu Xu, hãy gửi yêu cầu để StoryVerse đối soát
											ngay.
										</p>
										<button
											type="button"
											className="cr-history-empty-btn"
											onClick={() => openCreateRechargeComplaint(null)}
										>
											Gửi khiếu nại nạp xu
										</button>
									</div>
								) : (
									<div className="transaction-table-wrapper">
										<table className="transaction-table">
											<thead>
												<tr>
													<th>Ngày gửi</th>
													<th>Mã GD</th>
													<th>Lý do</th>
													<th style={{ textAlign: 'right' }}>Số tiền</th>
													<th style={{ textAlign: 'center' }}>
														Trạng thái
													</th>
													<th style={{ textAlign: 'center' }}>
														Chi tiết
													</th>
												</tr>
											</thead>
											<tbody>
												{myComplaints.map((cmp) => {
													const meta = getComplaintStatusMeta(cmp.status);
													return (
														<tr key={cmp.id}>
															<td>{formatDate(cmp.createdAt)}</td>
															<td className="col-code">
																{cmp.transactionCode ||
																	`KN #${cmp.id}`}
															</td>
															<td className="col-desc">
																{getComplaintReasonLabel(
																	cmp.reason,
																)}
																{cmp.compensatedCoins &&
																	cmp.compensatedCoins > 0 && (
																		<span className="cr-tx-bonus-note">
																			{' '}
																			(+
																			{formatCoinNumber(
																				cmp.compensatedCoins,
																			)}{' '}
																			Xu)
																		</span>
																	)}
															</td>
															<td className="col-amount">
																{cmp.rechargeAmount
																	? formatVndPrice(
																			Number(
																				cmp.rechargeAmount,
																			),
																		)
																	: '—'}
															</td>
															<td style={{ textAlign: 'center' }}>
																<span
																	className={`cr-tx-cmp-btn cr-tx-cmp-btn--${meta.badgeClass}`}
																>
																	{meta.shortLabel}
																</span>
															</td>
															<td style={{ textAlign: 'center' }}>
																<button
																	type="button"
																	className="cr-tx-cmp-btn"
																	onClick={() =>
																		openViewRechargeComplaint(
																			cmp,
																		)
																	}
																>
																	Xem
																</button>
															</td>
														</tr>
													);
												})}
											</tbody>
										</table>
									</div>
								)}
							</div>
						</motion.div>
					</motion.div>
				)}
			</AnimatePresence>

			{token && (
				<RechargeComplaintModal
					isOpen={complaintModalOpen}
					onClose={() => {
						setComplaintModalOpen(false);
						setComplaintTargetTx(null);
						setViewingComplaint(null);
					}}
					token={token}
					transaction={complaintTargetTx}
					packs={rechargePacks}
					existingData={viewingComplaint}
					onSuccess={() => {
						void fetchMyComplaints();
						setHistoryTab('complaints');
					}}
				/>
			)}
		</div>
	);
};

export default CoinRechargePage;
