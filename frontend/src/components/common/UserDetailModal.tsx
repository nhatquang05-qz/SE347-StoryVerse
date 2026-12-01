import React, { useCallback, useEffect, useState } from 'react';
import ReactDOM from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
	Calendar,
	Compass,
	Crown,
	Flame,
	Gem,
	Layers,
	MessageSquare,
	RotateCw,
	Shield,
	Sparkles,
	Star,
	TrendingUp,
	X,
} from 'lucide-react';
import '../../assets/styles/UserDetail.css';
import { getEquivalentLevelTitle, getLevelColor } from '../../utils/authUtils';
import {
	getLevelsUntilNextTier,
	getRankTierForLevel,
	normalizeExpPercent,
	type RankTierId,
} from '../../utils/userRankTierUtils';
import defaultAvatarImg from '../../assets/images/defaultAvatar.webp';

interface Comment {
	id: number;
	content: string;
	createdAt: string;
	comicTitle: string;
	comicCover: string;
	comicId: number;
	chapterNumber: number;
	chapterTitle?: string;
}

interface UserProfile {
	id: string;
	fullName: string;
	avatarUrl: string;
	level: number;
	levelSystem: string;
	joinDate: string;
	exp: number;
	recentComments: Comment[];
}

interface UserDetailModalProps {
	userId: string | null;
	isOpen: boolean;
	onClose: () => void;
}

const MODAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const renderTierIcon = (tierId: RankTierId, size = 15): React.ReactNode => {
	switch (tierId) {
		case 'supreme':
			return <Crown size={size} />;
		case 'legendary':
			return <Flame size={size} />;
		case 'epic':
			return <Sparkles size={size} />;
		case 'master':
			return <Gem size={size} />;
		case 'adept':
			return <Compass size={size} />;
		default:
			return <Shield size={size} />;
	}
};

const formatDateVi = (dateValue: string): string => {
	const parsed = new Date(dateValue);
	if (Number.isNaN(parsed.getTime())) return 'Không rõ';
	return parsed.toLocaleDateString('vi-VN');
};

const UserDetailModal: React.FC<UserDetailModalProps> = ({ userId, isOpen, onClose }) => {
	const [profile, setProfile] = useState<UserProfile | null>(null);
	const [loading, setLoading] = useState(false);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const fetchProfile = useCallback(async (id: string, signal?: AbortSignal) => {
		setLoading(true);
		setErrorMessage(null);
		try {
			const apiUrl = import.meta.env.VITE_API_BASE_URL || '/api';
			const res = await fetch(`${apiUrl}/users/profile/${id}`, { signal });
			if (!res.ok) throw new Error('Không thể tải hồ sơ người dùng');
			const data: UserProfile = await res.json();
			setProfile(data);
		} catch (error) {
			if (error instanceof DOMException && error.name === 'AbortError') return;
			console.error(error);
			setProfile(null);
			setErrorMessage('Không tìm thấy thông tin người dùng hoặc có lỗi kết nối.');
		} finally {
			if (!signal?.aborted) {
				setLoading(false);
			}
		}
	}, []);

	useEffect(() => {
		if (!isOpen || !userId) {
			setProfile(null);
			setErrorMessage(null);
			document.body.style.overflow = 'unset';
			return;
		}

		const controller = new AbortController();
		document.body.style.overflow = 'hidden';
		fetchProfile(userId, controller.signal);

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				onClose();
			}
		};

		window.addEventListener('keydown', handleKeyDown);

		return () => {
			controller.abort();
			window.removeEventListener('keydown', handleKeyDown);
			document.body.style.overflow = 'unset';
		};
	}, [isOpen, userId, fetchProfile, onClose]);

	const getAvatarSrc = (url: string | null | undefined): string => {
		if (!url || url === 'defaultAvatar.webp') return defaultAvatarImg;
		return url;
	};

	const tier = profile ? getRankTierForLevel(profile.level) : null;
	const levelColor = profile ? getLevelColor(profile.level) : '#94a3b8';
	const expPercent = profile ? normalizeExpPercent(profile.exp) : 0;
	const levelsToNextTier = profile ? getLevelsUntilNextTier(profile.level) : null;
	const tierClassName = tier ? `udm-tier-${tier.id}` : 'udm-tier-novice';

	const containerStyle = tier
		? ({
				'--udm-accent': tier.accentColor,
				'--udm-accent-2': tier.secondaryColor,
				'--udm-glow': tier.glowColor,
				'--udm-level-color': levelColor,
			} as React.CSSProperties)
		: undefined;

	return ReactDOM.createPortal(
		<AnimatePresence>
			{isOpen && (
				<motion.div
					className="udm-overlay"
					onClick={onClose}
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0 }}
					transition={{ duration: 0.2 }}
				>
					<motion.div
						className={`udm-container ${tierClassName}`}
						style={containerStyle}
						onClick={(e) => e.stopPropagation()}
						role="dialog"
						aria-modal="true"
						aria-label={
							profile ? `Hồ sơ của ${profile.fullName}` : 'Thông tin người dùng'
						}
						initial={{ opacity: 0, scale: 0.92, y: 18 }}
						animate={{ opacity: 1, scale: 1, y: 0 }}
						exit={{ opacity: 0, scale: 0.94, y: 12 }}
						transition={{ duration: 0.32, ease: MODAL_EASE }}
					>
						<button
							type="button"
							className="udm-close-btn"
							onClick={onClose}
							aria-label="Đóng cửa sổ"
						>
							<X size={18} />
						</button>

						{loading ? (
							<div className="udm-skeleton" aria-busy="true">
								<div className="udm-skeleton-banner">
									<div className="udm-skeleton-pill" />
									<div className="udm-skeleton-avatar" />
									<div className="udm-skeleton-name" />
									<div className="udm-skeleton-badge" />
								</div>
								<div className="udm-skeleton-body">
									<div className="udm-skeleton-stats">
										<div className="udm-skeleton-stat" />
										<div className="udm-skeleton-stat" />
										<div className="udm-skeleton-stat" />
									</div>
									<div className="udm-skeleton-bar" />
									<div className="udm-skeleton-card" />
									<div className="udm-skeleton-card" />
								</div>
							</div>
						) : profile && tier ? (
							<div className="udm-scroll-inner">
								<div className="udm-hero">
									<div className="udm-hero-ambient" aria-hidden="true">
										<span className="udm-orb udm-orb-1" />
										<span className="udm-orb udm-orb-2" />
										<span className="udm-hero-shimmer" />
									</div>

									{tier.hasParticles && (
										<div className="udm-particles" aria-hidden="true">
											<span className="udm-particle udm-p1" />
											<span className="udm-particle udm-p2" />
											<span className="udm-particle udm-p3" />
											<span className="udm-particle udm-p4" />
											<span className="udm-particle udm-p5" />
											<span className="udm-particle udm-p6" />
										</div>
									)}

									{tier.hasCornerOrnament && (
										<>
											<span
												className="udm-corner udm-corner-tl"
												aria-hidden="true"
											/>
											<span
												className="udm-corner udm-corner-tr"
												aria-hidden="true"
											/>
										</>
									)}

									<div className="udm-vip-topbar">
										<span className="udm-vip-ribbon">
											{renderTierIcon(tier.id, 14)}
											<span>{tier.vipTag}</span>
										</span>
										<span
											className="udm-stars"
											aria-label={`Xếp hạng ${tier.stars} trên 5 sao`}
										>
											{Array.from({ length: 5 }, (_, index) => (
												<Star
													key={index}
													size={12}
													className={
														index < tier.stars
															? 'udm-star udm-star-filled'
															: 'udm-star'
													}
												/>
											))}
										</span>
									</div>

									<div className="udm-avatar-stage">
										{tier.hasCrown && (
											<div className="udm-crown-badge" aria-hidden="true">
												<Crown size={22} />
											</div>
										)}
										<div className="udm-avatar-frame">
											{tier.hasAuraSpin && (
												<span
													className="udm-avatar-aura"
													aria-hidden="true"
												/>
											)}
											<span
												className="udm-avatar-ring"
												aria-hidden="true"
											/>
											<img
												src={getAvatarSrc(profile.avatarUrl)}
												alt={profile.fullName}
												className="udm-avatar-img"
											/>
											<span className="udm-level-chip">
												Lv.{profile.level}
											</span>
										</div>
									</div>

									<h2
										className={`udm-username ${tier.hasGradientName ? 'udm-username-vip' : ''}`}
									>
										{profile.fullName}
									</h2>

									<div className="udm-rank-badges">
										<div className="udm-level-tag">
											<span className="udm-level-tag-icon">
												{renderTierIcon(tier.id, 14)}
											</span>
											<span>
												{getEquivalentLevelTitle(
													profile.level,
													profile.levelSystem,
												)}
											</span>
											<span className="udm-tag-sweep" aria-hidden="true" />
										</div>
									</div>

									<p className="udm-tier-subtitle">{tier.subtitle}</p>
								</div>

								<div className="udm-body">
									<div className="udm-stats-grid">
										<div className="udm-stat-card">
											<span className="udm-stat-icon">
												<TrendingUp size={15} />
											</span>
											<span className="udm-stat-label">Cấp bậc</span>
											<strong className="udm-stat-value">
												Cấp {profile.level} · {tier.name}
											</strong>
										</div>

										<div className="udm-stat-card">
											<span className="udm-stat-icon">
												<Layers size={15} />
											</span>
											<span className="udm-stat-label">Hệ tu luyện</span>
											<strong className="udm-stat-value">
												{profile.levelSystem}
											</strong>
										</div>

										<div className="udm-stat-card">
											<span className="udm-stat-icon">
												<Calendar size={15} />
											</span>
											<span className="udm-stat-label">Gia nhập</span>
											<strong className="udm-stat-value">
												{formatDateVi(profile.joinDate)}
											</strong>
										</div>
									</div>

									<div className="udm-exp-panel">
										<div className="udm-exp-header">
											<span className="udm-exp-title">
												Kinh nghiệm cấp {profile.level}
											</span>
											<span className="udm-exp-percent">{expPercent}%</span>
										</div>
										<div
											className="udm-exp-track"
											role="progressbar"
											aria-valuenow={expPercent}
											aria-valuemin={0}
											aria-valuemax={100}
										>
											<motion.div
												className="udm-exp-fill"
												initial={{ width: 0 }}
												animate={{ width: `${expPercent}%` }}
												transition={{
													duration: 0.7,
													ease: MODAL_EASE,
													delay: 0.12,
												}}
											/>
										</div>
										<div className="udm-exp-footnote">
											{levelsToNextTier !== null && tier.nextTierName ? (
												<span>
													Còn <strong>{levelsToNextTier}</strong> cấp nữa
													để thăng hạng{' '}
													<strong>{tier.nextTierName}</strong>
												</span>
											) : (
												<span className="udm-max-tier-note">
													<Crown size={13} /> Đã đạt cảnh giới VIP tối
													thượng
												</span>
											)}
										</div>
									</div>

									<div className="udm-comments-section">
										<div className="udm-section-header">
											<h3 className="udm-section-title">
												<MessageSquare size={16} />
												<span>Bình luận gần đây</span>
											</h3>
											<span className="udm-count-pill">
												{profile.recentComments?.length ?? 0}
											</span>
										</div>

										{profile.recentComments &&
										profile.recentComments.length > 0 ? (
											<div className="udm-comments-list">
												{profile.recentComments.map((comment) => (
													<div
														key={comment.id}
														className="udm-comment-item"
													>
														<img
															src={comment.comicCover}
															alt={comment.comicTitle}
															className="udm-comic-cover"
														/>
														<div className="udm-comment-content">
															<div className="udm-comic-head">
																<span className="udm-comic-title">
																	{comment.comicTitle}
																</span>
																<span className="udm-chapter-pill">
																	Ch. {comment.chapterNumber}
																</span>
															</div>
															<p className="udm-comment-text">
																&ldquo;{comment.content}&rdquo;
															</p>
															<span className="udm-date">
																{formatDateVi(comment.createdAt)}
															</span>
														</div>
													</div>
												))}
											</div>
										) : (
											<div className="udm-empty">
												<MessageSquare size={22} />
												<p>Người dùng này chưa để lại bình luận nào.</p>
											</div>
										)}
									</div>
								</div>
							</div>
						) : (
							<div className="udm-error">
								<p>{errorMessage || 'Không tìm thấy thông tin người dùng.'}</p>
								{userId && (
									<button
										type="button"
										className="udm-retry-btn"
										onClick={() => fetchProfile(userId)}
									>
										<RotateCw size={14} /> Thử lại
									</button>
								)}
							</div>
						)}
					</motion.div>
				</motion.div>
			)}
		</AnimatePresence>,
		document.body,
	);
};

export default UserDetailModal;
