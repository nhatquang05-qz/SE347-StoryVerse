import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, BookOpen, Compass, Flame, Sparkles } from 'lucide-react';
import ProductList from '../components/common/ProductList';
import Hero from '../components/common/Hero/Hero';
import { type ComicSummary } from '../types/comicTypes';
import Pagination from '../components/common/Pagination';
import FeaturedTagsSection from '../components/common/FeaturedTagsSection/FeaturedTagsSection';
import TopComicsSection from '../components/common/TopComicSection';
import TopMembersSection from '../components/common/TopMembersSection';
import ChatLog from '../components/common/Chat/ChatLog';
import LoadingPage from '../components/common/Loading/LoadingScreen';
import '../assets/styles/HomePage.css';
import FlashSaleSection from '../components/common/FlashSaleSection';
import minigameBanner from '../assets/images/minigameChristmas/banner_minigame.webp';
import demonSlayerBanner from '../assets/images/banner/demon-slayer.webp';
import doraemonBanner from '../assets/images/banner/doraemon.webp';

const FULL_SECTION_ITEMS_PER_PAGE = 12;
const COMPACT_SECTION_ITEMS_PER_PAGE = 8;
const RECOMMENDED_MAX_ITEMS = 24;
const SECTION_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

const isDigitalComic = (comic: ComicSummary): boolean => Boolean(Number(comic.isDigital));

interface HomeSectionProps {
	title: string;
	subtitle?: string;
	icon?: React.ReactNode;
	accent?: 'primary' | 'amber' | 'rose';
	comics: ComicSummary[];
	isLoading: boolean;
	addSpacing?: boolean;
	showTabs?: boolean;
	variant?: 'full' | 'compact';
	viewAllLink?: string;
	viewAllLabel?: string;
}

const HomeSection: React.FC<HomeSectionProps> = ({
	title,
	subtitle,
	icon,
	accent = 'primary',
	comics,
	isLoading,
	addSpacing = false,
	showTabs = false,
	variant = 'full',
	viewAllLink,
	viewAllLabel = 'Xem tất cả',
}) => {
	const [pageIndex, setPageIndex] = useState(0);
	const [activeTab, setActiveTab] = useState<'physical' | 'digital'>('digital');
	const sectionRef = useRef<HTMLElement>(null);

	const itemsPerPage =
		variant === 'compact' ? COMPACT_SECTION_ITEMS_PER_PAGE : FULL_SECTION_ITEMS_PER_PAGE;

	const filteredComics = useMemo(() => {
		if (!showTabs) return comics;

		if (activeTab === 'physical') {
			return comics.filter((c) => !isDigitalComic(c));
		}
		return comics.filter((c) => isDigitalComic(c));
	}, [comics, activeTab, showTabs]);

	const totalItems = filteredComics.length;
	const totalPages = Math.ceil(totalItems / itemsPerPage);

	useEffect(() => {
		if (totalPages > 0 && pageIndex >= totalPages) {
			setPageIndex(Math.max(0, totalPages - 1));
		}
	}, [pageIndex, totalPages]);

	const startIndex = pageIndex * itemsPerPage;
	const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
	const currentComics = filteredComics.slice(startIndex, endIndex);

	const handleTabClick = (tab: 'physical' | 'digital') => {
		setActiveTab(tab);
		setPageIndex(0);
	};

	const handlePageChange = (page: number) => {
		const nextIndex = Math.max(0, Math.min(page - 1, totalPages - 1));
		if (nextIndex === pageIndex) return;
		setPageIndex(nextIndex);

		if (sectionRef.current) {
			const rect = sectionRef.current.getBoundingClientRect();
			const headerOffset = 92;
			if (rect.top < headerOffset) {
				window.scrollTo({
					top: window.scrollY + rect.top - headerOffset,
					behavior: 'smooth',
				});
			}
		}
	};

	const resolvedViewAllLink = showTabs
		? activeTab === 'digital'
			? '/digital-comics'
			: '/physical-comics'
		: viewAllLink;

	const sectionClasses = [
		'home-showcase-section',
		`home-showcase-section--${variant}`,
		`home-showcase-accent--${accent}`,
		addSpacing ? 'home-showcase-section--spaced' : '',
	]
		.filter(Boolean)
		.join(' ');

	return (
		<section ref={sectionRef} className={sectionClasses}>
			<div className="home-section-header">
				<div className="home-section-heading">
					{icon && <div className="home-section-icon">{icon}</div>}
					<div className="home-section-title-group">
						<h2 className="home-section-title">{title}</h2>
						{subtitle && <p className="home-section-subtitle">{subtitle}</p>}
					</div>
				</div>

				<div className="home-section-controls">
					{showTabs && (
						<div className="home-section-tabs" role="tablist" aria-label="Loại truyện">
							<button
								type="button"
								role="tab"
								aria-selected={activeTab === 'digital'}
								className={`tab-button ${activeTab === 'digital' ? 'active' : ''}`}
								onClick={() => handleTabClick('digital')}
							>
								Truyện online
							</button>
							<button
								type="button"
								role="tab"
								aria-selected={activeTab === 'physical'}
								className={`tab-button ${activeTab === 'physical' ? 'active' : ''}`}
								onClick={() => handleTabClick('physical')}
							>
								Truyện giấy
							</button>
						</div>
					)}

					{resolvedViewAllLink && (
						<Link to={resolvedViewAllLink} className="home-section-view-all">
							<span>{viewAllLabel}</span>
							<ArrowRight size={16} />
						</Link>
					)}
				</div>
			</div>

			{isLoading ? (
				<div
					className={`home-showcase-skeleton-grid ${variant === 'compact' ? 'home-showcase-skeleton-grid--compact' : ''}`}
				>
					{Array.from({ length: itemsPerPage }).map((_, idx) => (
						<div key={idx} className="home-showcase-skeleton-card" />
					))}
				</div>
			) : currentComics.length === 0 ? (
				<div className="home-section-empty">
					<BookOpen size={28} />
					<p>Hiện chưa có truyện nào trong mục này.</p>
				</div>
			) : (
				<AnimatePresence mode="wait">
					<motion.div
						key={`${activeTab}-${pageIndex}`}
						initial={{ opacity: 0, y: 10 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0, y: -8 }}
						transition={{ duration: 0.24, ease: SECTION_EASE }}
					>
						<ProductList
							comics={currentComics}
							className={
								variant === 'compact'
									? 'home-showcase-grid home-showcase-grid--compact'
									: 'home-showcase-grid'
							}
						/>
					</motion.div>
				</AnimatePresence>
			)}

			{!isLoading && totalPages > 1 && (
				<div className="home-section-footer">
					<span className="home-section-range">
						Hiển thị {startIndex + 1}–{endIndex} trong {totalItems} truyện
					</span>
					<div className="home-section-pagination">
						<Pagination
							currentPage={pageIndex + 1}
							totalPages={totalPages}
							onPageChange={handlePageChange}
							compact={variant === 'compact'}
						/>
					</div>
				</div>
			)}
		</section>
	);
};

const HomePage: React.FC = () => {
	const [isLoading, setIsLoading] = useState(true);
	const navigate = useNavigate();
	const [newReleasesComics, setNewReleasesComics] = useState<ComicSummary[]>([]);
	const [recommendedDigitalComics, setRecommendedDigitalComics] = useState<ComicSummary[]>([]);
	const [trendingComics, setTrendingComics] = useState<ComicSummary[]>([]);

	const [showLeftBanner, setShowLeftBanner] = useState(true);
	const [showRightBanner, setShowRightBanner] = useState(true);
	const leftBannerRef = useRef<HTMLDivElement>(null);
	const rightBannerRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const fetchAllComics = async () => {
			setIsLoading(true);
			try {
				const response = await fetch(`${API_URL}/comics?limit=100`);
				if (!response.ok) {
					throw new Error('Không thể tải truyện từ backend');
				}

				const responseData = await response.json();
				const allComics: ComicSummary[] = Array.isArray(responseData)
					? responseData
					: responseData.data || [];

				setNewReleasesComics(
					[...allComics].sort(
						(a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
					),
				);

				setRecommendedDigitalComics(
					[...allComics]
						.filter((c) => isDigitalComic(c))
						.sort((a, b) => {
							const ratingDiff =
								(Number(b.averageRating) || 0) - (Number(a.averageRating) || 0);
							if (ratingDiff !== 0) return ratingDiff;
							return (
								new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
							);
						})
						.slice(0, RECOMMENDED_MAX_ITEMS),
				);

				setTrendingComics(
					[...allComics]
						.filter((c) => !isDigitalComic(c))
						.sort((a, b) => (b.soldCount ?? 0) - (a.soldCount ?? 0)),
				);
			} catch (error) {
				console.error('Lỗi khi tải truyện:', error);
			} finally {
				setTimeout(() => setIsLoading(false), 500);
			}
		};

		fetchAllComics();
	}, []);

	useEffect(() => {
		const handleScroll = () => {
			const footer = document.querySelector('footer');
			if (!footer) return;

			const footerRect = footer.getBoundingClientRect();
			const viewportHeight = window.innerHeight;

			const banner = leftBannerRef.current || rightBannerRef.current;
			if (!banner) return;

			const bannerRect = banner.getBoundingClientRect();
			const bannerHeight = bannerRect.height;

			const bannerBottomPosition = viewportHeight / 2 + bannerHeight / 2;

			const footerTopPosition = footerRect.top;

			const gap = 10;

			let shiftAmount = 0;

			if (bannerBottomPosition > footerTopPosition - gap) {
				shiftAmount = bannerBottomPosition - (footerTopPosition - gap);
			}

			const transformValue = `translateY(calc(-50% - ${shiftAmount}px))`;

			if (leftBannerRef.current) {
				leftBannerRef.current.style.transform = transformValue;
			}
			if (rightBannerRef.current) {
				rightBannerRef.current.style.transform = transformValue;
			}
		};

		window.addEventListener('scroll', handleScroll);
		window.addEventListener('resize', handleScroll);

		handleScroll();

		return () => {
			window.removeEventListener('scroll', handleScroll);
			window.removeEventListener('resize', handleScroll);
		};
	}, [showLeftBanner, showRightBanner, isLoading]);

	if (isLoading) {
		return <LoadingPage />;
	}

	return (
		<div className="homepage-wrapper">
			<Hero />

			<div
				className="minigame-banner-section"
				style={{
					width: '100%',
					maxWidth: '1600px',
					margin: '20px auto 0',
					padding: '0 15px',
					boxSizing: 'border-box',
					userSelect: 'none',
					WebkitUserSelect: 'none',
				}}
				onClick={() => navigate('/christmas-event')}
			>
				<img
					src={minigameBanner}
					alt="Christmas Minigame Event"
					draggable={false}
					onContextMenu={(e) => e.preventDefault()}
					style={{
						width: '100%',
						height: 'auto',
						borderRadius: '12px',
						boxShadow: '0 4px 15px rgba(0,0,0,0.15)',
						transition: 'transform 0.3s ease',
					}}
					onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.01)')}
					onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
				/>
			</div>

			<FlashSaleSection />

			<div className="home-first-showcase">
				<HomeSection
					title="Mới Phát Hành"
					subtitle="Cập nhật những bộ truyện mới nhất mỗi ngày"
					icon={<Sparkles size={20} />}
					accent="primary"
					comics={newReleasesComics}
					isLoading={false}
					showTabs={true}
					variant="full"
				/>
			</div>

			<FeaturedTagsSection />
			<div className="top-and-chat-section">
				<div className="chat-column">
					<ChatLog />
					<HomeSection
						title="Truyện Đề Xuất"
						subtitle="Tuyển chọn truyện online được đánh giá cao dành cho bạn"
						icon={<Compass size={20} />}
						accent="amber"
						comics={recommendedDigitalComics}
						isLoading={false}
						addSpacing={true}
						variant="compact"
						viewAllLink="/digital-comics"
					/>
				</div>

				<aside className="top-comics-column">
					<TopComicsSection />
					<TopMembersSection />
				</aside>
			</div>
			<HomeSection
				title="Truyện Bán Chạy"
				subtitle="Những tựa truyện giấy được độc giả yêu thích và săn đón nhất"
				icon={<Flame size={20} />}
				accent="rose"
				comics={trendingComics}
				isLoading={false}
				showTabs={false}
				variant="full"
				viewAllLink="/physical-comics"
			/>

			{showLeftBanner && (
				<div className="side-banner left-banner" ref={leftBannerRef}>
					<button className="close-banner-btn" onClick={() => setShowLeftBanner(false)}>
						&times;
					</button>
					<img src={doraemonBanner} alt="Doraemon" />
				</div>
			)}

			{showRightBanner && (
				<div className="side-banner right-banner" ref={rightBannerRef}>
					<button className="close-banner-btn" onClick={() => setShowRightBanner(false)}>
						&times;
					</button>
					<img src={demonSlayerBanner} alt="Demon Slayer" />
				</div>
			)}
		</div>
	);
};

export default HomePage;
