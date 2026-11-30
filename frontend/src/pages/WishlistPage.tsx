import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
	Heart,
	Bookmark,
	BookOpen,
	ShoppingBag,
	Search,
	ArrowRight,
	Play,
	Clock,
	X,
	Trash2,
	Sparkles,
} from 'lucide-react';
import { useWishlist } from '../contexts/WishListContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import ProductList from '../components/common/ProductList';
import LoadingPage from '../components/common/Loading/LoadingScreen';
import { type ComicSummary, type ReadingBookmark } from '../types/comicTypes';
import { fetchUserBookmarks, removeReadingBookmark } from '../utils/bookmarkApi';
import {
	buildReaderResumeUrl,
	calculateReadingProgress,
	formatRelativeReadTime,
} from '../utils/bookmarkUtils';
import '../assets/styles/WishlistPage.css';

type WishlistTab = 'all' | 'continue' | 'digital' | 'physical';

const EASE_STANDARD: [number, number, number, number] = [0.22, 1, 0.36, 1];

const isDigitalComic = (item: ComicSummary): boolean => {
	const raw: unknown = item.isDigital;
	return raw === true || raw === 1 || raw === '1' || raw === 'true';
};

const WishlistPage: React.FC = () => {
	const { wishlistItems, wishlistCount } = useWishlist();
	const { currentUser, loading: authLoading } = useAuth();
	const { showToast } = useToast();

	const [searchTerm, setSearchTerm] = useState('');
	const [activeTab, setActiveTab] = useState<WishlistTab>('all');
	const [bookmarks, setBookmarks] = useState<ReadingBookmark[]>([]);
	const [isLoadingBookmarks, setIsLoadingBookmarks] = useState(false);
	const [removingComicId, setRemovingComicId] = useState<number | null>(null);

	useEffect(() => {
		if (!currentUser) {
			setBookmarks([]);
			return;
		}

		let cancelled = false;
		setIsLoadingBookmarks(true);

		fetchUserBookmarks()
			.then((data) => {
				if (!cancelled) {
					setBookmarks(data);
				}
			})
			.catch((error) => {
				console.error('Lỗi tải danh sách đọc tiếp:', error);
				if (!cancelled) {
					setBookmarks([]);
				}
			})
			.finally(() => {
				if (!cancelled) {
					setIsLoadingBookmarks(false);
				}
			});

		return () => {
			cancelled = true;
		};
	}, [currentUser]);

	const normalizedSearch = searchTerm.trim().toLowerCase();

	const digitalWishlist = useMemo(
		() => wishlistItems.filter((item) => isDigitalComic(item)),
		[wishlistItems],
	);

	const physicalWishlist = useMemo(
		() => wishlistItems.filter((item) => !isDigitalComic(item)),
		[wishlistItems],
	);

	const filteredBookmarks = useMemo(() => {
		if (!normalizedSearch) return bookmarks;
		return bookmarks.filter(
			(bm) =>
				bm.comicTitle.toLowerCase().includes(normalizedSearch) ||
				bm.comicAuthor.toLowerCase().includes(normalizedSearch),
		);
	}, [bookmarks, normalizedSearch]);

	const filteredDigital = useMemo(() => {
		if (!normalizedSearch) return digitalWishlist;
		return digitalWishlist.filter((item) =>
			item.title.toLowerCase().includes(normalizedSearch),
		);
	}, [digitalWishlist, normalizedSearch]);

	const filteredPhysical = useMemo(() => {
		if (!normalizedSearch) return physicalWishlist;
		return physicalWishlist.filter((item) =>
			item.title.toLowerCase().includes(normalizedSearch),
		);
	}, [physicalWishlist, normalizedSearch]);

	const handleRemoveBookmark = async (bookmark: ReadingBookmark) => {
		try {
			setRemovingComicId(bookmark.comicId);
			await removeReadingBookmark(bookmark.comicId);
			setBookmarks((prev) => prev.filter((item) => item.comicId !== bookmark.comicId));
			showToast(`Đã xóa "${bookmark.comicTitle}" khỏi mục Đọc tiếp.`, 'info');
		} catch (error) {
			console.error('Lỗi xóa bookmark:', error);
			showToast('Không thể xóa truyện khỏi mục Đọc tiếp.', 'error');
		} finally {
			setRemovingComicId(null);
		}
	};

	if (authLoading) {
		return <LoadingPage />;
	}

	if (!currentUser) {
		return (
			<div className="wl-container">
				<motion.div
					className="wl-empty-card"
					initial={{ opacity: 0, y: 18 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.4, ease: EASE_STANDARD }}
				>
					<div className="wl-icon-box">
						<Heart size={32} />
					</div>
					<h2 className="wl-empty-title">Đăng nhập để mở Tủ Truyện</h2>
					<p className="wl-empty-desc">
						Đồng bộ danh sách yêu thích và tự động lưu trang bạn đang đọc dở trên mọi
						thiết bị.
					</p>
					<Link to="/login" className="wl-btn wl-btn-primary">
						Đăng nhập ngay <ArrowRight size={18} />
					</Link>
				</motion.div>
			</div>
		);
	}

	const totalTracked = bookmarks.length + wishlistCount;
	const showContinueSection = activeTab === 'all' || activeTab === 'continue';
	const showDigitalSection = activeTab === 'all' || activeTab === 'digital';
	const showPhysicalSection = activeTab === 'all' || activeTab === 'physical';

	const hasAnyVisibleResult =
		(showContinueSection && filteredBookmarks.length > 0) ||
		(showDigitalSection && filteredDigital.length > 0) ||
		(showPhysicalSection && filteredPhysical.length > 0);

	return (
		<div className="wl-container">
			<motion.header
				className="wl-hero"
				initial={{ opacity: 0, y: 14 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.4, ease: EASE_STANDARD }}
			>
				<div className="wl-hero-content">
					<span className="wl-eyebrow">
						<Sparkles size={14} />
						Tủ truyện cá nhân
					</span>
					<h1 className="wl-page-title">Yêu Thích & Đọc Tiếp</h1>
					<p className="wl-hero-subtitle">
						Quay lại đúng trang truyện bạn đang đọc dở và quản lý bộ sưu tập yêu thích.
					</p>
				</div>

				<div className="wl-stats-row">
					<button
						type="button"
						className={`wl-stat-card ${activeTab === 'continue' ? 'active' : ''}`}
						onClick={() => setActiveTab('continue')}
					>
						<div className="wl-stat-icon continue">
							<Bookmark size={18} />
						</div>
						<div className="wl-stat-info">
							<span className="wl-stat-value">{bookmarks.length}</span>
							<span className="wl-stat-label">Đọc tiếp</span>
						</div>
					</button>

					<button
						type="button"
						className={`wl-stat-card ${activeTab === 'digital' ? 'active' : ''}`}
						onClick={() => setActiveTab('digital')}
					>
						<div className="wl-stat-icon digital">
							<BookOpen size={18} />
						</div>
						<div className="wl-stat-info">
							<span className="wl-stat-value">{digitalWishlist.length}</span>
							<span className="wl-stat-label">Đọc online</span>
						</div>
					</button>

					<button
						type="button"
						className={`wl-stat-card ${activeTab === 'physical' ? 'active' : ''}`}
						onClick={() => setActiveTab('physical')}
					>
						<div className="wl-stat-icon physical">
							<ShoppingBag size={18} />
						</div>
						<div className="wl-stat-info">
							<span className="wl-stat-value">{physicalWishlist.length}</span>
							<span className="wl-stat-label">Truyện giấy</span>
						</div>
					</button>
				</div>
			</motion.header>

			{totalTracked > 0 && (
				<div className="wl-toolbar">
					<div className="wl-tabs" role="tablist" aria-label="Bộ lọc tủ truyện">
						<button
							type="button"
							role="tab"
							aria-selected={activeTab === 'all'}
							className={`wl-tab-btn ${activeTab === 'all' ? 'active' : ''}`}
							onClick={() => setActiveTab('all')}
						>
							Tất cả
							<span className="wl-tab-count">{totalTracked}</span>
						</button>
						<button
							type="button"
							role="tab"
							aria-selected={activeTab === 'continue'}
							className={`wl-tab-btn ${activeTab === 'continue' ? 'active' : ''}`}
							onClick={() => setActiveTab('continue')}
						>
							<Bookmark size={15} />
							Đọc tiếp
							<span className="wl-tab-count">{bookmarks.length}</span>
						</button>
						<button
							type="button"
							role="tab"
							aria-selected={activeTab === 'digital'}
							className={`wl-tab-btn ${activeTab === 'digital' ? 'active' : ''}`}
							onClick={() => setActiveTab('digital')}
						>
							<BookOpen size={15} />
							Đọc online
							<span className="wl-tab-count">{digitalWishlist.length}</span>
						</button>
						<button
							type="button"
							role="tab"
							aria-selected={activeTab === 'physical'}
							className={`wl-tab-btn ${activeTab === 'physical' ? 'active' : ''}`}
							onClick={() => setActiveTab('physical')}
						>
							<ShoppingBag size={15} />
							Truyện giấy
							<span className="wl-tab-count">{physicalWishlist.length}</span>
						</button>
					</div>

					<div className="wl-search-box">
						<Search size={17} className="wl-search-icon" />
						<input
							type="text"
							placeholder="Tìm tên truyện hoặc tác giả..."
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
						/>
						{searchTerm && (
							<button
								type="button"
								className="wl-search-clear"
								onClick={() => setSearchTerm('')}
								aria-label="Xóa từ khóa tìm kiếm"
							>
								<X size={15} />
							</button>
						)}
					</div>
				</div>
			)}

			<div className="wl-body">
				{!isLoadingBookmarks && totalTracked === 0 ? (
					<motion.div
						className="wl-empty-card"
						initial={{ opacity: 0, y: 16 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.35, ease: EASE_STANDARD }}
					>
						<div className="wl-icon-box empty">
							<Heart size={32} />
						</div>
						<h2 className="wl-empty-title">Tủ truyện của bạn đang trống</h2>
						<p className="wl-empty-desc">
							Bắt đầu đọc bất kỳ bộ truyện online nào để lưu tự động vị trí đọc dở,
							hoặc nhấn trái tim để thêm truyện vào danh sách yêu thích.
						</p>
						<div className="wl-empty-actions">
							<Link to="/digital-comics" className="wl-btn wl-btn-primary">
								<BookOpen size={17} /> Khám phá truyện online
							</Link>
							<Link to="/physical-comics" className="wl-btn wl-btn-outline">
								<ShoppingBag size={17} /> Xem truyện giấy
							</Link>
						</div>
					</motion.div>
				) : (
					<>
						{showContinueSection && (isLoadingBookmarks || filteredBookmarks.length > 0 || activeTab === 'continue') && (
							<motion.section
								className="wl-section wl-continue-section"
								initial={{ opacity: 0, y: 14 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ duration: 0.35, ease: EASE_STANDARD }}
							>
								<div className="wl-section-header">
									<div className="wl-section-title-wrap">
										<div className="wl-section-icon continue">
											<Bookmark size={20} />
										</div>
										<div>
											<h2>Đọc tiếp</h2>
											<p>
												Mở lại đúng chương và trang bạn dừng lại gần đây
												nhất.
											</p>
										</div>
									</div>
									<span className="wl-section-badge">
										{filteredBookmarks.length} truyện
									</span>
								</div>

								{isLoadingBookmarks ? (
									<div className="wl-continue-grid">
										{[1, 2].map((skeletonId) => (
											<div
												key={skeletonId}
												className="wl-continue-card skeleton"
											/>
										))}
									</div>
								) : filteredBookmarks.length > 0 ? (
									<div className="wl-continue-grid">
										<AnimatePresence mode="popLayout">
											{filteredBookmarks.map((bm) => {
												const progress = calculateReadingProgress(
													bm.lastReadPage,
													bm.totalPages,
												);
												const resumeUrl = buildReaderResumeUrl(
													bm.comicId,
													bm.chapterNumber,
													bm.lastReadPage,
												);
												const isRemoving = removingComicId === bm.comicId;

												return (
													<motion.article
														key={bm.comicId}
														layout
														initial={{ opacity: 0, scale: 0.98 }}
														animate={{ opacity: 1, scale: 1 }}
														exit={{ opacity: 0, scale: 0.95 }}
														transition={{
															duration: 0.28,
															ease: EASE_STANDARD,
														}}
														className="wl-continue-card"
													>
														<Link
															to={`/comic/${bm.comicId}`}
															className="wl-continue-cover-link"
														>
															<img
																src={bm.coverImageUrl}
																alt={bm.comicTitle}
																className="wl-continue-cover"
																loading="lazy"
															/>
															<span className="wl-continue-percent-pill">
																{progress}%
															</span>
														</Link>

														<div className="wl-continue-info">
															<div className="wl-continue-top">
																<Link
																	to={`/comic/${bm.comicId}`}
																	className="wl-continue-title"
																>
																	{bm.comicTitle}
																</Link>
																<button
																	type="button"
																	className="wl-continue-remove-btn"
																	onClick={() =>
																		handleRemoveBookmark(bm)
																	}
																	disabled={isRemoving}
																	title="Xóa khỏi mục Đọc tiếp"
																	aria-label={`Xóa ${bm.comicTitle} khỏi mục Đọc tiếp`}
																>
																	<Trash2 size={15} />
																</button>
															</div>

															<div className="wl-continue-meta">
																{bm.comicAuthor && (
																	<span className="wl-continue-author">
																		{bm.comicAuthor}
																	</span>
																)}
																<span className="wl-continue-time">
																	<Clock size={12} />
																	{formatRelativeReadTime(
																		bm.updatedAt,
																	)}
																</span>
															</div>

															<div className="wl-continue-location">
																<span className="wl-chapter-chip">
																	Chương {bm.chapterNumber}
																</span>
																<span className="wl-page-text">
																	Trang {bm.lastReadPage} /{' '}
																	{bm.totalPages}
																</span>
															</div>

															<div className="wl-progress-track">
																<div
																	className="wl-progress-fill"
																	style={{
																		width: `${progress}%`,
																	}}
																/>
															</div>

															<div className="wl-continue-actions">
																<Link
																	to={resumeUrl}
																	className="wl-resume-btn"
																>
																	<Play
																		size={14}
																		fill="currentColor"
																	/>
																	Đọc tiếp
																</Link>
																<Link
																	to={`/comic/${bm.comicId}`}
																	className="wl-detail-link"
																>
																	Chi tiết
																</Link>
															</div>
														</div>
													</motion.article>
												);
											})}
										</AnimatePresence>
									</div>
								) : (
									!normalizedSearch && (
										<div className="wl-inline-empty">
											<Bookmark size={28} />
											<p>
												Bạn chưa có truyện nào đang đọc dở. Mở một chương
												truyện bất kỳ để hệ thống tự động lưu trang đọc.
											</p>
											<Link
												to="/digital-comics"
												className="wl-btn wl-btn-outline"
											>
												Tìm truyện đọc ngay
											</Link>
										</div>
									)
								)}
							</motion.section>
						)}

						{showDigitalSection &&
							(filteredDigital.length > 0 ||
								(activeTab === 'digital' && !normalizedSearch)) && (
								<motion.section
									className="wl-section wl-format-section online"
									initial={{ opacity: 0, y: 14 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ duration: 0.35, ease: EASE_STANDARD }}
								>
									<div className="wl-section-header">
										<div className="wl-section-title-wrap">
											<div className="wl-section-icon digital">
												<BookOpen size={20} />
											</div>
											<div>
												<h2>Yêu thích · Đọc online</h2>
												<p>
													Những câu chuyện luôn bên bạn trên mọi thiết bị.
												</p>
											</div>
										</div>
										<span className="wl-section-badge">
											{filteredDigital.length} truyện
										</span>
									</div>

									{filteredDigital.length > 0 ? (
										<ProductList comics={filteredDigital} />
									) : (
										<div className="wl-inline-empty">
											<BookOpen size={28} />
											<p>Chưa có truyện online nào trong danh sách yêu thích.</p>
											<Link
												to="/digital-comics"
												className="wl-btn wl-btn-outline"
											>
												Khám phá truyện online
											</Link>
										</div>
									)}
								</motion.section>
							)}

						{showPhysicalSection &&
							(filteredPhysical.length > 0 ||
								(activeTab === 'physical' && !normalizedSearch)) && (
								<motion.section
									className="wl-section wl-format-section physical"
									initial={{ opacity: 0, y: 14 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ duration: 0.35, ease: EASE_STANDARD }}
								>
									<div className="wl-section-header">
										<div className="wl-section-title-wrap">
											<div className="wl-section-icon physical">
												<ShoppingBag size={20} />
											</div>
											<div>
												<h2>Yêu thích · Truyện giấy</h2>
												<p>
													Bộ sưu tập dành cho những trang sách trên tay.
												</p>
											</div>
										</div>
										<span className="wl-section-badge physical">
											{filteredPhysical.length} truyện
										</span>
									</div>

									{filteredPhysical.length > 0 ? (
										<ProductList comics={filteredPhysical} />
									) : (
										<div className="wl-inline-empty">
											<ShoppingBag size={28} />
											<p>Chưa có truyện giấy nào trong danh sách yêu thích.</p>
											<Link
												to="/physical-comics"
												className="wl-btn wl-btn-outline"
											>
												Khám phá truyện giấy
											</Link>
										</div>
									)}
								</motion.section>
							)}

						{normalizedSearch && !hasAnyVisibleResult && (
							<div className="wl-no-result">
								<Search size={36} />
								<p>
									Không tìm thấy truyện nào khớp với từ khóa &ldquo;{searchTerm}
									&rdquo;
								</p>
								<button
									type="button"
									className="wl-btn wl-btn-outline"
									onClick={() => setSearchTerm('')}
								>
									Xóa từ khóa
								</button>
							</div>
						)}
					</>
				)}
			</div>
		</div>
	);
};

export default WishlistPage;
