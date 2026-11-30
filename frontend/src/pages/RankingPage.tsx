import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
	TrendingUp,
	BookOpen,
	Users,
	Crown,
	ChevronDown,
	ChevronUp,
	Trophy,
	Flame,
	Sparkles,
	ShoppingBag,
	Eye,
	Target,
	ArrowRight,
	Zap,
	CalendarCheck,
	Award,
	Lock,
} from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import {
	getEquivalentLevelTitle as getLevelTitleUtil,
	getTextColorForBackground,
} from '../utils/authUtils';
import UserDetailModal from '../components/common/UserDetailModal';
import StarRating from '../components/common/StarRating';
import top1ComicBadge from '../assets/images/top1comic.avif';
import top2ComicBadge from '../assets/images/top2comic.avif';
import top3ComicBadge from '../assets/images/top3comic.avif';
import top1MemberBadge from '../assets/images/top1.avif';
import top2MemberBadge from '../assets/images/top2.avif';
import top3MemberBadge from '../assets/images/top3.avif';
import defaultAvatarImg from '../assets/images/defaultAvatar.webp';
import '../assets/styles/RankingPage.css';

type Timeframe = 'day' | 'week' | 'month';
type RankingType = 'member' | 'digital' | 'physical';

interface RawRankResponseItem {
	id: number | string;
	title?: string;
	username?: string;
	fullName?: string;
	coverImageUrl?: string;
	avatarUrl?: string;
	totalViews?: number | string;
	totalPurchases?: number | string;
	totalPoints?: number | string;
	level?: number | string;
	levelSystem?: string;
	author?: string | number;
	averageRating?: number | string;
}

interface RankItem {
	id: number | string;
	title: string;
	fullName: string;
	coverImageUrl: string;
	avatarUrl: string;
	totalViews: number;
	totalPurchases: number;
	totalPoints: number;
	rank: number;
	level: number;
	levelSystem: string;
	author: string;
	averageRating: number;
}

interface CategoryConfig {
	id: RankingType;
	label: string;
	shortLabel: string;
	subtitle: string;
	icon: React.FC<{ size?: number; className?: string }>;
}

const CATEGORIES: CategoryConfig[] = [
	{
		id: 'member',
		label: 'Top Thành Viên',
		shortLabel: 'Thành Viên',
		subtitle: 'Bảng vàng vinh danh những độc giả cấp độ & điểm kinh nghiệm cao nhất StoryVerse',
		icon: Users,
	},
	{
		id: 'digital',
		label: 'Truyện Online Hot',
		shortLabel: 'Truyện Online',
		subtitle: 'Những siêu phẩm được cộng đồng cày xuyên đêm với lượt đọc bùng nổ',
		icon: BookOpen,
	},
	{
		id: 'physical',
		label: 'Truyện Giấy Bán Chạy',
		shortLabel: 'Truyện Giấy',
		subtitle: 'Các ấn phẩm sưu tầm được độc giả săn đón nhiều nhất trên kệ sách',
		icon: ShoppingBag,
	},
];

const TIMEFRAMES: { id: Timeframe; label: string }[] = [
	{ id: 'day', label: 'Hôm Nay' },
	{ id: 'week', label: 'Tuần Này' },
	{ id: 'month', label: 'Tháng Này' },
];

const RANKING_BADGES = {
	comic: { 1: top1ComicBadge, 2: top2ComicBadge, 3: top3ComicBadge },
	member: { 1: top1MemberBadge, 2: top2MemberBadge, 3: top3MemberBadge },
} as const;

const PODIUM_TITLES: Record<1 | 2 | 3, string> = {
	1: 'QUÁN QUÂN',
	2: 'Á QUÂN',
	3: 'QUÝ QUÂN',
};

const PODIUM_ROMAN: Record<1 | 2 | 3, string> = {
	1: 'I',
	2: 'II',
	3: 'III',
};

const INITIAL_LIST_ITEMS = 10;
const MAX_LIST_ITEMS = 100;
const MOTION_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const getAvatarSrc = (url: string | null | undefined): string => {
	if (!url || url === 'defaultAvatar.webp') return defaultAvatarImg;
	return url;
};

const getItemMetric = (item: RankItem, type: RankingType): number => {
	if (type === 'member') return Math.floor(item.totalPoints);
	if (type === 'digital') return item.totalViews;
	return item.totalPurchases;
};

const getMetricUnit = (type: RankingType): string => {
	if (type === 'member') return 'điểm';
	if (type === 'digital') return 'lượt đọc';
	return 'đã bán';
};

const useRankingData = (type: RankingType, timeframe: Timeframe) => {
	const [data, setData] = useState<RankItem[]>([]);
	const [loading, setLoading] = useState<boolean>(true);
	const [error, setError] = useState<string | null>(null);

	const fetchData = useCallback(async () => {
		setLoading(true);
		setError(null);

		try {
			const endpoint = type === 'member' ? 'members' : type;
			const url =
				type === 'member'
					? `/api/rankings/${endpoint}`
					: `/api/rankings/${endpoint}?period=${timeframe}`;

			const response = await axios.get<RawRankResponseItem[]>(url);

			const rankedData: RankItem[] = response.data.map((item, index) => {
				let authorDisplay = 'Đang cập nhật';
				if (item.author && typeof item.author === 'string' && isNaN(Number(item.author))) {
					authorDisplay = item.author;
				}

				return {
					id: item.id,
					rank: index + 1,
					title: item.title || 'Truyện chưa có tên',
					fullName: item.fullName || item.username || 'Người dùng ẩn danh',
					coverImageUrl: item.coverImageUrl || '/default-image.webp',
					avatarUrl: item.avatarUrl || 'defaultAvatar.webp',
					level: parseInt(String(item.level ?? 1), 10) || 1,
					levelSystem: item.levelSystem || 'default',
					totalViews: parseInt(String(item.totalViews ?? 0), 10) || 0,
					totalPurchases: parseInt(String(item.totalPurchases ?? 0), 10) || 0,
					totalPoints: parseFloat(String(item.totalPoints ?? 0)) || 0,
					author: authorDisplay,
					averageRating: parseFloat(String(item.averageRating ?? 0)) || 0,
				};
			});

			setData(rankedData);
		} catch (err: unknown) {
			console.error(`Error fetching ${type} rankings:`, err);
			if (axios.isAxiosError(err)) {
				const errMsg = (err.response?.data as { error?: string } | undefined)?.error;
				setError(errMsg || 'Không thể tải bảng xếp hạng lúc này. Vui lòng thử lại.');
			} else {
				setError('Không thể tải bảng xếp hạng lúc này. Vui lòng thử lại.');
			}
			setData([]);
		} finally {
			setLoading(false);
		}
	}, [type, timeframe]);

	useEffect(() => {
		fetchData();
	}, [fetchData]);

	return { data, loading, error, refetch: fetchData };
};

interface MyRankBannerProps {
	members: RankItem[];
	getLevelColor: (level: number) => string;
}

const MyRankBanner: React.FC<MyRankBannerProps> = ({ members, getLevelColor }) => {
	const { currentUser, openLoginRequest } = useAuth();

	const rankStatus = useMemo(() => {
		if (!currentUser || members.length === 0) return null;

		const myPoints = Math.floor((currentUser.level || 1) * 100 + (currentUser.exp || 0));
		const myIndex = members.findIndex((m) => String(m.id) === String(currentUser.id));

		if (myIndex === 0) {
			const runnerUp = members[1];
			const lead = runnerUp ? Math.max(0, myPoints - Math.floor(runnerUp.totalPoints)) : 0;
			return {
				inBoard: true,
				rank: 1,
				myPoints,
				progress: 100,
				headline: 'Bạn đang ngự trị trên Đỉnh Vinh Quang!',
				detail: runnerUp
					? `Đang dẫn trước Á Quân ${runnerUp.fullName} khoảng ${lead.toLocaleString('vi-VN')} điểm. Tiếp tục giữ vững ngôi vương nhé!`
					: 'Bạn là người dẫn đầu toàn cõi StoryVerse!',
				targetLabel: 'Ngôi Vương #1',
			};
		}

		if (myIndex > 0) {
			const rank = myIndex + 1;
			const rival = members[myIndex - 1];
			const rivalPoints = Math.floor(rival.totalPoints);
			const gap = Math.max(1, rivalPoints - myPoints + 1);
			const progress = Math.min(99, Math.max(8, Math.round((myPoints / Math.max(1, rivalPoints)) * 100)));

			return {
				inBoard: true,
				rank,
				myPoints,
				progress,
				headline: `Bạn đang giữ Hạng #${rank} toàn hệ thống!`,
				detail: `Chỉ cần thêm ${gap.toLocaleString('vi-VN')} điểm nữa để vượt mặt ${rival.fullName} (Hạng #${rank - 1})!`,
				targetLabel: `Mục tiêu: Hạng #${rank - 1}`,
			};
		}

		const lastMember = members[members.length - 1];
		const threshold = Math.floor(lastMember.totalPoints);
		const gap = Math.max(1, threshold - myPoints + 1);
		const progress = Math.min(96, Math.max(5, Math.round((myPoints / Math.max(1, threshold)) * 100)));

		return {
			inBoard: false,
			rank: null,
			myPoints,
			progress,
			headline: 'Bảng Vàng đang chờ tên bạn tỏa sáng!',
			detail: `Còn thiếu ${gap.toLocaleString('vi-VN')} điểm để vượt qua Hạng #${lastMember.rank} và ghi danh vào Top ${members.length}!`,
			targetLabel: `Mục tiêu: Top ${members.length}`,
		};
	}, [currentUser, members]);

	if (!currentUser) {
		return (
			<motion.div
				className="rp-my-rank-card rp-my-rank-guest"
				initial={{ opacity: 0, y: 16 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.45, ease: MOTION_EASE }}
			>
				<div className="rp-my-rank-guest-left">
					<div className="rp-my-rank-icon-box">
						<Lock size={22} />
					</div>
					<div>
						<h3 className="rp-my-rank-headline">
							Bạn muốn khắc tên mình lên Bảng Vàng StoryVerse?
						</h3>
						<p className="rp-my-rank-detail">
							Đăng nhập để xem thứ hạng cá nhân, tích lũy EXP khi đọc truyện mỗi ngày và
							chinh phục ngôi vị Quán Quân!
						</p>
					</div>
				</div>
				<button type="button" className="rp-my-rank-cta" onClick={openLoginRequest}>
					<span>Đăng Nhập & Tham Chiến</span>
					<ArrowRight size={16} />
				</button>
			</motion.div>
		);
	}

	if (!rankStatus) return null;

	const levelColor = getLevelColor(currentUser.level || 1);
	const levelTextColor = getTextColorForBackground(levelColor);
	const levelTitle = getLevelTitleUtil(
		currentUser.level || 1,
		currentUser.levelSystem || 'default',
	);

	return (
		<motion.div
			className={`rp-my-rank-card ${rankStatus.rank === 1 ? 'rp-my-rank-champion' : ''}`}
			initial={{ opacity: 0, y: 16 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.45, ease: MOTION_EASE }}
		>
			<div className="rp-my-rank-user">
				<div className="rp-my-rank-avatar-wrap">
					<img
						src={getAvatarSrc(currentUser.avatarUrl)}
						alt={currentUser.fullName}
						className="rp-my-rank-avatar"
						onError={(e) => {
							(e.target as HTMLImageElement).src = defaultAvatarImg;
						}}
					/>
					<span className="rp-my-rank-pill">
						{rankStatus.rank ? `#${rankStatus.rank}` : 'TOP ?'}
					</span>
				</div>

				<div className="rp-my-rank-info">
					<div className="rp-my-rank-name-row">
						<span className="rp-my-rank-name">{currentUser.fullName}</span>
						<span
							className="rp-level-badge"
							style={{ backgroundColor: levelColor, color: levelTextColor }}
						>
							{levelTitle}
						</span>
						<span className="rp-my-rank-points">
							<Flame size={14} />
							{rankStatus.myPoints.toLocaleString('vi-VN')} điểm
						</span>
					</div>
					<p className="rp-my-rank-headline">{rankStatus.headline}</p>
					<p className="rp-my-rank-detail">{rankStatus.detail}</p>

					<div className="rp-my-rank-progress-wrap">
						<div className="rp-my-rank-progress-track">
							<motion.div
								className="rp-my-rank-progress-fill"
								initial={{ width: 0 }}
								animate={{ width: `${rankStatus.progress}%` }}
								transition={{ duration: 0.9, ease: MOTION_EASE }}
							/>
						</div>
						<div className="rp-my-rank-progress-meta">
							<span>
								<Target size={13} /> {rankStatus.targetLabel}
							</span>
							<span>{rankStatus.progress}%</span>
						</div>
					</div>
				</div>
			</div>

			<Link to="/digital-comics" className="rp-my-rank-cta">
				<Zap size={16} />
				<span>Cày EXP Ngay</span>
			</Link>
		</motion.div>
	);
};

interface PodiumCardProps {
	item: RankItem;
	type: RankingType;
	leaderMetric: number;
	isCurrentUser: boolean;
	onMemberClick: (userId: number | string) => void;
	getLevelColor: (level: number) => string;
}

const PodiumCard: React.FC<PodiumCardProps> = ({
	item,
	type,
	leaderMetric,
	isCurrentUser,
	onMemberClick,
	getLevelColor,
}) => {
	const rank = item.rank as 1 | 2 | 3;
	const isMember = type === 'member';
	const metric = getItemMetric(item, type);
	const metricFormatted = metric.toLocaleString('vi-VN');
	const gapToFirst = Math.max(0, leaderMetric - metric);

	const levelColor = getLevelColor(item.level);
	const textColor = getTextColorForBackground(levelColor);
	const levelTitle = getLevelTitleUtil(item.level, item.levelSystem);

	const delayMap: Record<1 | 2 | 3, number> = { 1: 0.12, 2: 0.22, 3: 0.3 };

	const cardInner = (
		<>
			{rank === 1 && <div className="rp-podium-spotlight" aria-hidden="true" />}
			<div className="rp-podium-shimmer" aria-hidden="true" />

			<div className="rp-podium-header-strip">
				<span className="rp-podium-ribbon">
					{rank === 1 && <Crown size={14} className="rp-crown-svg" />}
					{PODIUM_TITLES[rank]}
				</span>
				{isCurrentUser && <span className="rp-you-chip">BẠN</span>}
			</div>

			<div className="rp-podium-media">
				{rank === 1 && <div className="rp-podium-aura" aria-hidden="true" />}
				<img
					src={isMember ? getAvatarSrc(item.avatarUrl) : item.coverImageUrl}
					alt={isMember ? item.fullName : item.title}
					className={isMember ? 'rp-podium-avatar' : 'rp-podium-cover'}
					onError={(e) => {
						(e.target as HTMLImageElement).src = isMember
							? defaultAvatarImg
							: '/default-image.webp';
					}}
				/>
				<img
					src={isMember ? RANKING_BADGES.member[rank] : RANKING_BADGES.comic[rank]}
					alt={`Huy hiệu Top ${rank}`}
					className="rp-podium-badge-img"
				/>
			</div>

			<div className="rp-podium-body">
				<h3 className="rp-podium-name">{isMember ? item.fullName : item.title}</h3>

				{isMember ? (
					<div className="rp-podium-sub">
						<span
							className="rp-level-badge"
							style={{ backgroundColor: levelColor, color: textColor }}
						>
							{levelTitle}
						</span>
					</div>
				) : (
					<p className="rp-podium-author">{item.author}</p>
				)}

				<div className="rp-podium-metric-box">
					{isMember ? (
						<>
							<Flame size={16} className="rp-metric-icon" />
							<span className="rp-metric-value">{metricFormatted}</span>
							<span className="rp-metric-unit">điểm</span>
						</>
					) : (
						<div className="rp-podium-comic-stats">
							<span className="rp-podium-rating">
								<StarRating rating={item.averageRating} size={13} maxStars={1} />
								<span>{item.averageRating.toFixed(1)}</span>
							</span>
							<span className="rp-podium-divider">•</span>
							<span className="rp-podium-views">
								{type === 'digital' ? <Eye size={14} /> : <ShoppingBag size={14} />}
								<strong>{metricFormatted}</strong>
							</span>
						</div>
					)}
				</div>

				{rank > 1 && gapToFirst > 0 && (
					<div className="rp-podium-gap">
						Cách Top 1: -{gapToFirst.toLocaleString('vi-VN')} {getMetricUnit(type)}
					</div>
				)}
				{rank === 1 && (
					<div className="rp-podium-gap rp-podium-gap-king">
						<Sparkles size={12} /> Dẫn đầu bảng xếp hạng
					</div>
				)}
			</div>

			<div className="rp-pedestal-base" aria-hidden="true">
				<span className="rp-pedestal-numeral">{PODIUM_ROMAN[rank]}</span>
			</div>
		</>
	);

	const className = `rp-podium-card rp-rank-${rank} ${isMember ? 'rp-is-member' : 'rp-is-comic'} ${
		isCurrentUser ? 'rp-is-you' : ''
	}`;

	return (
		<motion.div
			className={`rp-podium-slot rp-slot-${rank}`}
			initial={{ opacity: 0, y: 36, scale: 0.96 }}
			animate={{ opacity: 1, y: 0, scale: 1 }}
			transition={{ duration: 0.55, delay: delayMap[rank], ease: MOTION_EASE }}
		>
			{isMember ? (
				<div
					role="button"
					tabIndex={0}
					className={className}
					onClick={() => onMemberClick(item.id)}
					onKeyDown={(e) => {
						if (e.key === 'Enter' || e.key === ' ') {
							e.preventDefault();
							onMemberClick(item.id);
						}
					}}
				>
					{cardInner}
				</div>
			) : (
				<Link to={`/comic/${item.id}`} className={className}>
					{cardInner}
				</Link>
			)}
		</motion.div>
	);
};

interface ContenderRowProps {
	item: RankItem;
	type: RankingType;
	leaderMetric: number;
	isCurrentUser: boolean;
	index: number;
	onMemberClick: (userId: number | string) => void;
	getLevelColor: (level: number) => string;
}

const ContenderRow: React.FC<ContenderRowProps> = ({
	item,
	type,
	leaderMetric,
	isCurrentUser,
	index,
	onMemberClick,
	getLevelColor,
}) => {
	const isMember = type === 'member';
	const metric = getItemMetric(item, type);
	const metricFormatted = metric.toLocaleString('vi-VN');
	const ratio = leaderMetric > 0 ? Math.min(100, Math.max(4, Math.round((metric / leaderMetric) * 100))) : 0;
	const isTopTen = item.rank <= 10;

	const levelColor = getLevelColor(item.level);
	const textColor = getTextColorForBackground(levelColor);
	const levelTitle = getLevelTitleUtil(item.level, item.levelSystem);

	const rowContent = (
		<>
			<div className={`rp-row-rank ${isTopTen ? 'rp-row-rank-top10' : ''}`}>
				<span className="rp-row-rank-num">#{item.rank}</span>
				{isTopTen && <span className="rp-row-top10-tag">TOP 10</span>}
			</div>

			{isMember ? (
				<img
					src={getAvatarSrc(item.avatarUrl)}
					alt={item.fullName}
					className="rp-row-avatar"
					onError={(e) => {
						(e.target as HTMLImageElement).src = defaultAvatarImg;
					}}
				/>
			) : (
				<div className="rp-row-cover">
					<img
						src={item.coverImageUrl}
						alt={item.title}
						onError={(e) => {
							(e.target as HTMLImageElement).src = '/default-image.webp';
						}}
					/>
				</div>
			)}

			<div className="rp-row-main">
				<div className="rp-row-title-line">
					<h4 className="rp-row-title">{isMember ? item.fullName : item.title}</h4>
					{isCurrentUser && <span className="rp-you-chip">BẠN</span>}
				</div>

				<div className="rp-row-meta">
					{isMember ? (
						<span
							className="rp-level-badge rp-level-badge-sm"
							style={{ backgroundColor: levelColor, color: textColor }}
						>
							{levelTitle}
						</span>
					) : (
						<>
							<span className="rp-row-author">{item.author}</span>
							<span className="rp-row-rating">
								<StarRating rating={item.averageRating} size={12} maxStars={1} />
								{item.averageRating.toFixed(1)}
							</span>
						</>
					)}
				</div>

				<div className="rp-row-bar-track" aria-hidden="true">
					<div className="rp-row-bar-fill" style={{ width: `${ratio}%` }} />
				</div>
			</div>

			<div className="rp-row-score">
				<span className="rp-row-score-value">
					{isMember ? (
						<Flame size={14} className="rp-row-score-icon" />
					) : (
						<TrendingUp size={14} className="rp-row-score-icon" />
					)}
					{metricFormatted}
				</span>
				<span className="rp-row-score-unit">{getMetricUnit(type)}</span>
			</div>
		</>
	);

	const rowClass = `rp-row-item ${isCurrentUser ? 'rp-row-you' : ''}`;

	return (
		<motion.div
			initial={{ opacity: 0, y: 12 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{
				duration: 0.32,
				delay: Math.min(index * 0.035, 0.35),
				ease: MOTION_EASE,
			}}
		>
			{isMember ? (
				<div
					role="button"
					tabIndex={0}
					className={rowClass}
					onClick={() => onMemberClick(item.id)}
					onKeyDown={(e) => {
						if (e.key === 'Enter' || e.key === ' ') {
							e.preventDefault();
							onMemberClick(item.id);
						}
					}}
				>
					{rowContent}
				</div>
			) : (
				<Link to={`/comic/${item.id}`} className={rowClass}>
					{rowContent}
				</Link>
			)}
		</motion.div>
	);
};

const RankingSkeleton: React.FC = () => (
	<div className="rp-skeleton-wrap" aria-busy="true" aria-label="Đang tải bảng xếp hạng">
		<div className="rp-skeleton-podium">
			<div className="rp-skeleton-card rp-skeleton-side" />
			<div className="rp-skeleton-card rp-skeleton-center" />
			<div className="rp-skeleton-card rp-skeleton-side" />
		</div>
		<div className="rp-skeleton-rows">
			{Array.from({ length: 6 }).map((_, idx) => (
				<div key={idx} className="rp-skeleton-row" />
			))}
		</div>
	</div>
);

const RankingPage: React.FC = () => {
	const { currentUser, getLevelColor, loading: authLoading } = useAuth();
	const [activeCategory, setActiveCategory] = useState<RankingType>('member');
	const [timeframe, setTimeframe] = useState<Timeframe>('week');
	const [visibleCount, setVisibleCount] = useState<number>(INITIAL_LIST_ITEMS);

	const [selectedUserProfileId, setSelectedUserProfileId] = useState<number | string | null>(
		null,
	);
	const [isUserModalOpen, setIsUserModalOpen] = useState<boolean>(false);

	const { data, loading, error, refetch } = useRankingData(activeCategory, timeframe);

	const currentCategoryConfig =
		CATEGORIES.find((cat) => cat.id === activeCategory) || CATEGORIES[0];

	const top3Data = useMemo(() => data.slice(0, 3), [data]);
	const podiumSorted = useMemo(() => {
		const rank2 = top3Data.find((d) => d.rank === 2);
		const rank1 = top3Data.find((d) => d.rank === 1);
		const rank3 = top3Data.find((d) => d.rank === 3);
		return [rank2, rank1, rank3].filter((item): item is RankItem => Boolean(item));
	}, [top3Data]);

	const restData = useMemo(() => data.slice(3, 3 + visibleCount), [data, visibleCount]);
	const leaderMetric = useMemo(
		() => (data.length > 0 ? getItemMetric(data[0], activeCategory) : 0),
		[data, activeCategory],
	);

	const isExpandedLimit = 3 + visibleCount >= data.length || visibleCount >= MAX_LIST_ITEMS;
	const showLoadMore = data.length > 3 + INITIAL_LIST_ITEMS || visibleCount > INITIAL_LIST_ITEMS;

	const handleCategoryChange = (nextCategory: RankingType) => {
		setActiveCategory(nextCategory);
		setVisibleCount(INITIAL_LIST_ITEMS);
	};

	const handleTimeframeChange = (nextTimeframe: Timeframe) => {
		setTimeframe(nextTimeframe);
		setVisibleCount(INITIAL_LIST_ITEMS);
	};

	const handleMemberClick = (userId: number | string) => {
		setSelectedUserProfileId(userId);
		setIsUserModalOpen(true);
	};

	const handleLoadMore = () => {
		if (isExpandedLimit) {
			setVisibleCount(INITIAL_LIST_ITEMS);
			const listAnchor = document.getElementById('rp-contenders-anchor');
			if (listAnchor) listAnchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
		} else {
			setVisibleCount((prev) => Math.min(prev + 10, MAX_LIST_ITEMS));
		}
	};

	if (authLoading) {
		return (
			<div className="rp-wrapper">
				<div className="rp-container" style={{ paddingTop: '6rem' }}>
					<RankingSkeleton />
				</div>
			</div>
		);
	}

	return (
		<div className="rp-wrapper">
			<header className="rp-hero">
				<div className="rp-hero-bg-layer" aria-hidden="true" />
				<div className="rp-hero-grid-overlay" aria-hidden="true" />
				<div className="rp-hero-orb rp-hero-orb-1" aria-hidden="true" />
				<div className="rp-hero-orb rp-hero-orb-2" aria-hidden="true" />

				<motion.div
					className="rp-hero-content"
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.6, ease: MOTION_EASE }}
				>
					<div className="rp-hero-eyebrow">
						<Trophy size={15} />
						<span>ĐẠI SẢNH DANH VỌNG STORYVERSE</span>
						<span className="rp-live-dot" aria-hidden="true" />
						<span className="rp-live-text">TRỰC TIẾP</span>
					</div>

					<h1 className="rp-main-title">BẢNG XẾP HẠNG VINH DANH</h1>

					<p className="rp-subtitle">
						Nơi tôn vinh những độc giả huyền thoại và siêu phẩm bứt phá mọi kỷ lục. Tích
						lũy kinh nghiệm mỗi ngày để đưa tên bạn lên ngôi vị Quán Quân!
					</p>

					<nav className="rp-category-bar" aria-label="Chọn loại bảng xếp hạng">
						{CATEGORIES.map((cat) => {
							const Icon = cat.icon;
							const isActive = activeCategory === cat.id;
							return (
								<button
									key={cat.id}
									type="button"
									className={`rp-category-btn ${isActive ? 'active' : ''}`}
									onClick={() => handleCategoryChange(cat.id)}
								>
									{isActive && (
										<motion.span
											layoutId="rp-active-category-pill"
											className="rp-category-pill-bg"
											transition={{ duration: 0.35, ease: MOTION_EASE }}
										/>
									)}
									<span className="rp-category-btn-inner">
										<Icon size={18} />
										<span>{cat.label}</span>
									</span>
								</button>
							);
						})}
					</nav>
				</motion.div>
			</header>

			<div className="rp-container">
				<div className="rp-board-header">
					<div className="rp-board-heading">
						<div className="rp-board-icon-wrap">
							<currentCategoryConfig.icon size={24} />
						</div>
						<div>
							<h2 className="rp-board-title">{currentCategoryConfig.label}</h2>
							<p className="rp-board-subtitle">{currentCategoryConfig.subtitle}</p>
						</div>
					</div>

					{activeCategory !== 'member' && (
						<div className="rp-timeframe-switch" role="tablist" aria-label="Lọc thời gian">
							{TIMEFRAMES.map((tf) => {
								const isActive = timeframe === tf.id;
								return (
									<button
										key={tf.id}
										type="button"
										role="tab"
										aria-selected={isActive}
										className={`rp-tf-btn ${isActive ? 'active' : ''}`}
										onClick={() => handleTimeframeChange(tf.id)}
									>
										{tf.label}
									</button>
								);
							})}
						</div>
					)}
				</div>

				{activeCategory === 'member' && !loading && !error && (
					<MyRankBanner members={data} getLevelColor={getLevelColor} />
				)}

				<AnimatePresence mode="wait">
					<motion.div
						key={`${activeCategory}-${activeCategory === 'member' ? 'all' : timeframe}`}
						initial={{ opacity: 0, y: 12 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0, y: -8 }}
						transition={{ duration: 0.3, ease: MOTION_EASE }}
					>
						{loading && <RankingSkeleton />}

						{!loading && error && (
							<div className="rp-state-card rp-state-error">
								<p>{error}</p>
								<button type="button" className="rp-retry-btn" onClick={refetch}>
									Thử Tải Lại
								</button>
							</div>
						)}

						{!loading && !error && data.length === 0 && (
							<div className="rp-state-card">
								<Trophy size={36} className="rp-state-icon" />
								<p>Chưa có dữ liệu xếp hạng cho khung thời gian này.</p>
							</div>
						)}

						{!loading && !error && data.length > 0 && (
							<>
								<section className="rp-podium-stage" aria-label="Top 3 dẫn đầu">
									<div className="rp-podium-grid">
										{podiumSorted.map((item) => (
											<PodiumCard
												key={item.id}
												item={item}
												type={activeCategory}
												leaderMetric={leaderMetric}
												isCurrentUser={
													activeCategory === 'member' &&
													Boolean(currentUser) &&
													String(currentUser?.id) === String(item.id)
												}
												onMemberClick={handleMemberClick}
												getLevelColor={getLevelColor}
											/>
										))}
									</div>
								</section>

								{restData.length > 0 && (
									<section
										id="rp-contenders-anchor"
										className="rp-contenders-section"
										aria-label="Các thứ hạng tiếp theo"
									>
										<div className="rp-contenders-head">
											<h3 className="rp-contenders-title">
												<Award size={18} />
												<span>Đường Đua Bứt Phá</span>
											</h3>
											<span className="rp-contenders-count">
												Hiển thị Top 4 – {3 + restData.length} / {data.length}
											</span>
										</div>

										<div className="rp-row-list">
											{restData.map((item, idx) => (
												<ContenderRow
													key={item.id}
													item={item}
													type={activeCategory}
													leaderMetric={leaderMetric}
													isCurrentUser={
														activeCategory === 'member' &&
														Boolean(currentUser) &&
														String(currentUser?.id) === String(item.id)
													}
													index={idx}
													onMemberClick={handleMemberClick}
													getLevelColor={getLevelColor}
												/>
											))}
										</div>

										{showLoadMore && (
											<div className="rp-load-more-container">
												<button
													type="button"
													onClick={handleLoadMore}
													className="rp-load-more-btn"
												>
													{isExpandedLimit ? (
														<>
															<span>Thu Gọn Danh Sách</span>
															<ChevronUp size={16} />
														</>
													) : (
														<>
															<span>Xem Thêm 10 Thứ Hạng</span>
															<ChevronDown size={16} />
														</>
													)}
												</button>
											</div>
										)}
									</section>
								)}
							</>
						)}
					</motion.div>
				</AnimatePresence>

				{activeCategory === 'member' && (
					<section className="rp-climb-guide" aria-label="Bí kíp leo hạng nhanh">
						<div className="rp-climb-guide-head">
							<Sparkles size={18} className="rp-climb-guide-icon" />
							<h3>Bí Kíp Bứt Tốc Lên Bảng Vàng</h3>
						</div>
						<div className="rp-climb-cards">
							<Link to="/digital-comics" className="rp-climb-card">
								<div className="rp-climb-card-icon rp-climb-blue">
									<BookOpen size={20} />
								</div>
								<div>
									<h4>Đọc Truyện Tích EXP</h4>
									<p>Mỗi chương truyện bạn khám phá đều cộng điểm kinh nghiệm thăng cấp.</p>
								</div>
								<ArrowRight size={16} className="rp-climb-arrow" />
							</Link>

							<Link to="/profile" className="rp-climb-card">
								<div className="rp-climb-card-icon rp-climb-gold">
									<CalendarCheck size={20} />
								</div>
								<div>
									<h4>Điểm Danh Mỗi Ngày</h4>
									<p>Duy trì chuỗi đăng nhập liên tiếp để nhận quà và tăng tốc cảnh giới.</p>
								</div>
								<ArrowRight size={16} className="rp-climb-arrow" />
							</Link>

							<Link to="/recharge" className="rp-climb-card">
								<div className="rp-climb-card-icon rp-climb-purple">
									<Zap size={20} />
								</div>
								<div>
									<h4>Mở Khóa & Ủng Hộ</h4>
									<p>Mở khóa chương VIP và nạp xu để nhận lượng EXP bứt phá vượt trội.</p>
								</div>
								<ArrowRight size={16} className="rp-climb-arrow" />
							</Link>
						</div>
					</section>
				)}

				<footer className="rp-footer">
					<p>
						Bảng xếp hạng StoryVerse được đồng bộ tự động theo thời gian thực. Chúc bạn sớm
						chạm đỉnh vinh quang!
					</p>
				</footer>
			</div>

			{isUserModalOpen && (
				<UserDetailModal
					userId={selectedUserProfileId ? String(selectedUserProfileId) : null}
					isOpen={isUserModalOpen}
					onClose={() => setIsUserModalOpen(false)}
				/>
			)}
		</div>
	);
};

export default RankingPage;
