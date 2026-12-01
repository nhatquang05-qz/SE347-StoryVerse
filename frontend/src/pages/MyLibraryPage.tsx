import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
	ArrowRight,
	Bookmark,
	BookOpen,
	CheckCircle2,
	Clock,
	Layers,
	Lock,
	Play,
	Search,
	Sparkles,
	Star,
	Trash2,
	Unlock,
	User,
	X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import LoadingScreen from '../components/common/Loading/LoadingScreen';
import { type ReadingBookmark } from '../types/comicTypes';
import { fetchUserBookmarks, removeReadingBookmark } from '../utils/bookmarkApi';
import {
	buildReaderResumeUrl,
	calculateReadingProgress,
	formatRelativeReadTime,
} from '../utils/bookmarkUtils';
import { getApiBaseUrl, getApiOrigin } from '../utils/apiConfig';
import {
	formatComicStatusLabel,
	getBookmarkUnlockSummary,
	groupUnlockedChaptersByComic,
	resolveLibraryImageUrl,
	sortLibraryComics,
	type LibraryComic,
	type LibrarySortOption,
	type UnlockedChapterRaw,
} from '../utils/libraryUtils';
import '../assets/styles/MyLibraryPage.css';

type LibraryTab = 'all' | 'unlocked' | 'continue';

const EASE_STANDARD: [number, number, number, number] = [0.22, 1, 0.36, 1];

const MyLibraryPage: React.FC = () => {
	const { currentUser, token, loading: authLoading } = useAuth();
	const { showToast } = useToast();

	const [activeTab, setActiveTab] = useState<LibraryTab>('all');
	const [searchQuery, setSearchQuery] = useState('');
	const [sortBy, setSortBy] = useState<LibrarySortOption>('recent');

	const [purchasedComics, setPurchasedComics] = useState<LibraryComic[]>([]);
	const [bookmarks, setBookmarks] = useState<ReadingBookmark[]>([]);
	const [isLoadingLibrary, setIsLoadingLibrary] = useState(true);
	const [removingComicId, setRemovingComicId] = useState<number | null>(null);

	const apiUrl = getApiBaseUrl();
	const domainUrl = getApiOrigin(apiUrl);

	useEffect(() => {
		if (!currentUser || !token) {
			setPurchasedComics([]);
			setBookmarks([]);
			setIsLoadingLibrary(false);
			return;
		}

		let cancelled = false;
		setIsLoadingLibrary(true);

		const loadLibraryData = async () => {
			const [unlockedResult, bookmarksResult] = await Promise.allSettled([
				fetch(`${apiUrl}/users/unlocked-chapters`, {
					headers: { Authorization: `Bearer ${token}` },
				}).then(async (res) => {
					if (!res.ok) {
						throw new Error('Không thể tải danh sách chương đã mở khóa.');
					}
					const data: UnlockedChapterRaw[] = await res.json();
					return Array.isArray(data) ? data : [];
				}),
				fetchUserBookmarks(),
			]);

			if (cancelled) return;

			if (unlockedResult.status === 'fulfilled') {
				setPurchasedComics(groupUnlockedChaptersByComic(unlockedResult.value));
			} else {
				console.error('Lỗi tải chương đã mở khóa:', unlockedResult.reason);
				setPurchasedComics([]);
			}

			if (bookmarksResult.status === 'fulfilled') {
				setBookmarks(bookmarksResult.value);
			} else {
				console.error('Lỗi tải danh sách đọc tiếp:', bookmarksResult.reason);
				setBookmarks([]);
			}

			setIsLoadingLibrary(false);
		};

		loadLibraryData();

		return () => {
			cancelled = true;
		};
	}, [currentUser, token, apiUrl]);

	const libraryByComicId = useMemo(
		() => new Map<number, LibraryComic>(purchasedComics.map((c) => [c.comicId, c])),
		[purchasedComics],
	);

	const bookmarkByComicId = useMemo(
		() => new Map<number, ReadingBookmark>(bookmarks.map((bm) => [bm.comicId, bm])),
		[bookmarks],
	);

	const totalUnlockedChapters = useMemo(
		() => purchasedComics.reduce((sum, item) => sum + item.unlockedChaptersCount, 0),
		[purchasedComics],
	);

	const normalizedSearch = searchQuery.trim().toLowerCase();

	const filteredBookmarks = useMemo(() => {
		if (!normalizedSearch) return bookmarks;
		return bookmarks.filter(
			(bm) =>
				bm.comicTitle.toLowerCase().includes(normalizedSearch) ||
				bm.comicAuthor.toLowerCase().includes(normalizedSearch),
		);
	}, [bookmarks, normalizedSearch]);

	const filteredPurchased = useMemo(() => {
		const matched = normalizedSearch
			? purchasedComics.filter(
					(comic) =>
						comic.title.toLowerCase().includes(normalizedSearch) ||
						comic.author.toLowerCase().includes(normalizedSearch),
				)
			: purchasedComics;
		return sortLibraryComics(matched, sortBy);
	}, [purchasedComics, normalizedSearch, sortBy]);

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
		return <LoadingScreen />;
	}

	if (!currentUser) {
		return (
			<div className="ml-container">
				<motion.div
					className="ml-empty-card"
					initial={{ opacity: 0, y: 18 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.4, ease: EASE_STANDARD }}
				>
					<div className="ml-icon-box">
						<BookOpen size={32} />
					</div>
					<h2 className="ml-empty-title">Đăng nhập để mở Thư Viện Số</h2>
					<p className="ml-empty-desc">
						Xem toàn bộ các bộ truyện bạn đã mở khóa, theo dõi tiến độ mở chương và đọc
						tiếp ngay vị trí bạn dừng lại.
					</p>
					<Link to="/login" className="ml-btn ml-btn-primary">
						Đăng nhập ngay <ArrowRight size={18} />
					</Link>
				</motion.div>
			</div>
		);
	}

	const totalTracked = purchasedComics.length + bookmarks.length;
	const showContinueSection = activeTab === 'all' || activeTab === 'continue';
	const showUnlockedSection = activeTab === 'all' || activeTab === 'unlocked';

	const hasAnyVisibleResult =
		(showContinueSection && filteredBookmarks.length > 0) ||
		(showUnlockedSection && filteredPurchased.length > 0);

	return (
		<div className="ml-container">
			<motion.header
				className="ml-hero"
				initial={{ opacity: 0, y: 14 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.4, ease: EASE_STANDARD }}
			>
				<div className="ml-hero-content">
					<span className="ml-eyebrow">
						<Sparkles size={14} />
						Thư viện số cá nhân
					</span>
					<h1 className="ml-page-title">Thư Viện Số</h1>
					<p className="ml-hero-subtitle">
						Quản lý các bộ truyện đã mở khóa, kiểm tra tiến độ mở chương và quay lại
						đúng trang truyện bạn đang đọc dở.
					</p>
				</div>

				<div className="ml-stats-row">
					<button
						type="button"
						className={`ml-stat-card ${activeTab === 'unlocked' ? 'active' : ''}`}
						onClick={() => setActiveTab('unlocked')}
					>
						<div className="ml-stat-icon unlocked">
							<Unlock size={18} />
						</div>
						<div className="ml-stat-info">
							<span className="ml-stat-value">{purchasedComics.length}</span>
							<span className="ml-stat-label">Truyện đã mở</span>
						</div>
					</button>

					<button
						type="button"
						className={`ml-stat-card ${activeTab === 'continue' ? 'active' : ''}`}
						onClick={() => setActiveTab('continue')}
					>
						<div className="ml-stat-icon continue">
							<Bookmark size={18} />
						</div>
						<div className="ml-stat-info">
							<span className="ml-stat-value">{bookmarks.length}</span>
							<span className="ml-stat-label">Đọc tiếp</span>
						</div>
					</button>

					<button
						type="button"
						className="ml-stat-card"
						onClick={() => setActiveTab('unlocked')}
					>
						<div className="ml-stat-icon chapters">
							<Layers size={18} />
						</div>
						<div className="ml-stat-info">
							<span className="ml-stat-value">{totalUnlockedChapters}</span>
							<span className="ml-stat-label">Chương đã mở</span>
						</div>
					</button>
				</div>
			</motion.header>

			{(totalTracked > 0 || isLoadingLibrary) && (
				<div className="ml-toolbar">
					<div className="ml-tabs" role="tablist" aria-label="Bộ lọc thư viện số">
						<button
							type="button"
							role="tab"
							aria-selected={activeTab === 'all'}
							className={`ml-tab-btn ${activeTab === 'all' ? 'active' : ''}`}
							onClick={() => setActiveTab('all')}
						>
							Tất cả
							<span className="ml-tab-count">{totalTracked}</span>
						</button>
						<button
							type="button"
							role="tab"
							aria-selected={activeTab === 'unlocked'}
							className={`ml-tab-btn ${activeTab === 'unlocked' ? 'active' : ''}`}
							onClick={() => setActiveTab('unlocked')}
						>
							<Unlock size={15} />
							Truyện đã mở
							<span className="ml-tab-count">{purchasedComics.length}</span>
						</button>
						<button
							type="button"
							role="tab"
							aria-selected={activeTab === 'continue'}
							className={`ml-tab-btn ${activeTab === 'continue' ? 'active' : ''}`}
							onClick={() => setActiveTab('continue')}
						>
							<Bookmark size={15} />
							Đọc tiếp
							<span className="ml-tab-count">{bookmarks.length}</span>
						</button>
					</div>

					<div className="ml-toolbar-controls">
						{showUnlockedSection && purchasedComics.length > 1 && (
							<select
								className="ml-sort-select"
								value={sortBy}
								onChange={(e) => setSortBy(e.target.value as LibrarySortOption)}
								aria-label="Sắp xếp truyện đã mở"
							>
								<option value="recent">Mới mở gần đây</option>
								<option value="most-unlocked">Mở nhiều chương nhất</option>
								<option value="title">Tên truyện (A-Z)</option>
							</select>
						)}

						<div className="ml-search-box">
							<Search size={17} className="ml-search-icon" />
							<input
								type="text"
								placeholder="Tìm tên truyện hoặc tác giả..."
								value={searchQuery}
								onChange={(e) => setSearchQuery(e.target.value)}
							/>
							{searchQuery && (
								<button
									type="button"
									className="ml-search-clear"
									onClick={() => setSearchQuery('')}
									aria-label="Xóa từ khóa tìm kiếm"
								>
									<X size={15} />
								</button>
							)}
						</div>
					</div>
				</div>
			)}

			<div className="ml-body">
				{!isLoadingLibrary && totalTracked === 0 ? (
					<motion.div
						className="ml-empty-card"
						initial={{ opacity: 0, y: 16 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.35, ease: EASE_STANDARD }}
					>
						<div className="ml-icon-box empty">
							<BookOpen size={32} />
						</div>
						<h2 className="ml-empty-title">Thư viện số của bạn đang trống</h2>
						<p className="ml-empty-desc">
							Mở khóa chương truyện trả phí hoặc bắt đầu đọc bất kỳ bộ truyện online
							nào để lưu vào thư viện số của bạn.
						</p>
						<div className="ml-empty-actions">
							<Link to="/digital-comics" className="ml-btn ml-btn-primary">
								<BookOpen size={17} /> Khám phá truyện online
							</Link>
							<Link to="/ranking" className="ml-btn ml-btn-outline">
								Xem bảng xếp hạng
							</Link>
						</div>
					</motion.div>
				) : (
					<>
						{showContinueSection &&
							(isLoadingLibrary ||
								filteredBookmarks.length > 0 ||
								activeTab === 'continue') && (
								<motion.section
									className="ml-section ml-continue-section"
									initial={{ opacity: 0, y: 14 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ duration: 0.35, ease: EASE_STANDARD }}
								>
									<div className="ml-section-header">
										<div className="ml-section-title-wrap">
											<div className="ml-section-icon continue">
												<Bookmark size={20} />
											</div>
											<div>
												<h2>Đọc tiếp</h2>
												<p>
													Mở lại đúng chương và trang bạn dừng lại gần đây
													nhất kèm trạng thái mở khóa.
												</p>
											</div>
										</div>
										<span className="ml-section-badge">
											{filteredBookmarks.length} truyện
										</span>
									</div>

									{isLoadingLibrary ? (
										<div className="ml-continue-grid">
											{[1, 2].map((skeletonId) => (
												<div
													key={skeletonId}
													className="ml-continue-card skeleton"
												/>
											))}
										</div>
									) : filteredBookmarks.length > 0 ? (
										<div className="ml-continue-grid">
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
													const isRemoving =
														removingComicId === bm.comicId;
													const unlockSummary = getBookmarkUnlockSummary(
														bm.comicId,
														libraryByComicId,
													);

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
															className="ml-continue-card"
														>
															<Link
																to={`/comic/${bm.comicId}`}
																className="ml-continue-cover-link"
															>
																<img
																	src={resolveLibraryImageUrl(
																		bm.coverImageUrl,
																		domainUrl,
																	)}
																	alt={bm.comicTitle}
																	className="ml-continue-cover"
																	loading="lazy"
																/>
																<span className="ml-continue-percent-pill">
																	{progress}%
																</span>
															</Link>

															<div className="ml-continue-info">
																<div className="ml-continue-top">
																	<Link
																		to={`/comic/${bm.comicId}`}
																		className="ml-continue-title"
																	>
																		{bm.comicTitle}
																	</Link>
																	<button
																		type="button"
																		className="ml-continue-remove-btn"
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

																<div className="ml-continue-meta">
																	{bm.comicAuthor && (
																		<span className="ml-continue-author">
																			{bm.comicAuthor}
																		</span>
																	)}
																	<span className="ml-continue-time">
																		<Clock size={12} />
																		{formatRelativeReadTime(
																			bm.updatedAt,
																		)}
																	</span>
																</div>

																<div className="ml-unlock-inline-row">
																	<span
																		className={`ml-unlock-pill is-${unlockSummary.unlockStatus}`}
																	>
																		{unlockSummary.unlockStatus ===
																		'full' ? (
																			<CheckCircle2
																				size={12}
																			/>
																		) : unlockSummary.hasUnlocked ? (
																			<Unlock size={12} />
																		) : (
																			<Lock size={12} />
																		)}
																		{unlockSummary.badgeLabel}
																	</span>
																</div>

																<div className="ml-continue-location">
																	<span className="ml-chapter-chip">
																		Chương {bm.chapterNumber}
																		{bm.totalChapters > 0
																			? ` / ${bm.totalChapters}`
																			: ''}
																	</span>
																	<span className="ml-page-text">
																		Trang {bm.lastReadPage} /{' '}
																		{bm.totalPages}
																	</span>
																</div>

																<div className="ml-progress-track">
																	<div
																		className="ml-progress-fill"
																		style={{
																			width: `${progress}%`,
																		}}
																	/>
																</div>

																<div className="ml-continue-actions">
																	<Link
																		to={resumeUrl}
																		className="ml-resume-btn"
																	>
																		<Play
																			size={14}
																			fill="currentColor"
																		/>
																		Đọc tiếp
																	</Link>
																	<Link
																		to={`/comic/${bm.comicId}`}
																		className="ml-detail-link"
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
											<div className="ml-inline-empty">
												<Bookmark size={28} />
												<p>
													Bạn chưa có truyện nào đang đọc dở. Mở một
													chương truyện bất kỳ để hệ thống tự động lưu
													trang đọc.
												</p>
												<Link
													to="/digital-comics"
													className="ml-btn ml-btn-outline"
												>
													Tìm truyện đọc ngay
												</Link>
											</div>
										)
									)}
								</motion.section>
							)}

						{showUnlockedSection &&
							(isLoadingLibrary ||
								filteredPurchased.length > 0 ||
								activeTab === 'unlocked') && (
								<motion.section
									className="ml-section ml-unlocked-section"
									initial={{ opacity: 0, y: 14 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ duration: 0.35, ease: EASE_STANDARD }}
								>
									<div className="ml-section-header">
										<div className="ml-section-title-wrap">
											<div className="ml-section-icon unlocked">
												<Unlock size={20} />
											</div>
											<div>
												<h2>Truyện đã mở khóa</h2>
												<p>
													Toàn bộ truyện bạn đã sở hữu chương trả phí kèm
													tiến độ mở chương chi tiết.
												</p>
											</div>
										</div>
										<span className="ml-section-badge unlocked">
											{filteredPurchased.length} truyện
										</span>
									</div>

									{isLoadingLibrary ? (
										<div className="ml-unlocked-grid">
											{[1, 2, 3].map((skeletonId) => (
												<div
													key={skeletonId}
													className="ml-unlocked-card skeleton"
												/>
											))}
										</div>
									) : filteredPurchased.length > 0 ? (
										<div className="ml-unlocked-grid">
											<AnimatePresence mode="popLayout">
												{filteredPurchased.map((comic) => {
													const bookmark = bookmarkByComicId.get(
														comic.comicId,
													);
													const primaryReadUrl = bookmark
														? buildReaderResumeUrl(
																bookmark.comicId,
																bookmark.chapterNumber,
																bookmark.lastReadPage,
															)
														: `/read/${comic.comicId}/${comic.latestUnlockedChapter}`;

													const unlockedRatioLabel =
														comic.totalPaidChapters > 0
															? `${comic.unlockedChaptersCount} / ${comic.totalPaidChapters} chương trả phí`
															: comic.totalChapters > 0
																? `${comic.unlockedChaptersCount} / ${comic.totalChapters} chương`
																: `${comic.unlockedChaptersCount} chương`;

													return (
														<motion.article
															key={comic.comicId}
															layout
															initial={{ opacity: 0, y: 10 }}
															animate={{ opacity: 1, y: 0 }}
															exit={{ opacity: 0, scale: 0.96 }}
															transition={{
																duration: 0.28,
																ease: EASE_STANDARD,
															}}
															className="ml-unlocked-card"
														>
															<Link
																to={`/comic/${comic.comicId}`}
																className="ml-unlocked-cover-wrap"
															>
																<img
																	src={resolveLibraryImageUrl(
																		comic.coverImageUrl,
																		domainUrl,
																	)}
																	alt={comic.title}
																	className="ml-unlocked-cover"
																	loading="lazy"
																/>
																<span
																	className={`ml-comic-status-badge is-${comic.comicStatus.toLowerCase()}`}
																>
																	{formatComicStatusLabel(
																		comic.comicStatus,
																	)}
																</span>
																<span className="ml-cover-count-badge">
																	{comic.unlockStatus === 'full'
																		? 'Trọn bộ'
																		: `${comic.unlockedChaptersCount} chương`}
																</span>
															</Link>

															<div className="ml-unlocked-body">
																<div className="ml-unlocked-head">
																	<Link
																		to={`/comic/${comic.comicId}`}
																		className="ml-unlocked-title"
																	>
																		{comic.title}
																	</Link>

																	<div className="ml-unlocked-meta">
																		<span className="ml-meta-item">
																			<User size={12} />
																			{comic.author}
																		</span>
																		{comic.averageRating >
																			0 && (
																			<span className="ml-meta-item is-rating">
																				<Star
																					size={12}
																					fill="currentColor"
																				/>
																				{comic.averageRating.toFixed(
																					1,
																				)}
																			</span>
																		)}
																		{comic.lastUnlockedAt && (
																			<span className="ml-meta-item">
																				<Clock size={12} />
																				{formatRelativeReadTime(
																					comic.lastUnlockedAt,
																				)}
																			</span>
																		)}
																	</div>
																</div>

																<div className="ml-unlock-box">
																	<div className="ml-unlock-box-top">
																		<span
																			className={`ml-unlock-pill is-${comic.unlockStatus}`}
																		>
																			{comic.unlockStatus ===
																			'full' ? (
																				<>
																					<CheckCircle2
																						size={12}
																					/>
																					Đã mở trọn bộ
																				</>
																			) : comic.unlockStatus ===
																			  'partial' ? (
																				<>
																					<Unlock
																						size={12}
																					/>
																					Đã mở một phần
																				</>
																			) : (
																				<>
																					<Unlock
																						size={12}
																					/>
																					Đã mở khóa
																				</>
																			)}
																		</span>

																		{comic.unlockStatus ===
																			'partial' &&
																			comic.remainingPaidChapters >
																				0 && (
																				<span className="ml-remaining-text">
																					Còn{' '}
																					{
																						comic.remainingPaidChapters
																					}{' '}
																					chương chưa mở
																				</span>
																			)}
																	</div>

																	<div className="ml-unlock-stats-lines">
																		<div className="ml-unlock-stat-line">
																			<span>Đã mở</span>
																			<strong>
																				{unlockedRatioLabel}
																			</strong>
																		</div>
																		<div className="ml-unlock-stat-line">
																			<span>Mở tới</span>
																			<strong>
																				Chương{' '}
																				{
																					comic.latestUnlockedChapter
																				}
																				{comic.latestChapterNumber >
																					comic.latestUnlockedChapter && (
																					<span className="ml-latest-total">
																						{' '}
																						/ Ch.{' '}
																						{
																							comic.latestChapterNumber
																						}
																					</span>
																				)}
																			</strong>
																		</div>
																	</div>

																	<div className="ml-unlock-progress-track">
																		<div
																			className={`ml-unlock-progress-fill is-${comic.unlockStatus}`}
																			style={{
																				width: `${comic.unlockProgressPercent}%`,
																			}}
																		/>
																	</div>

																	{comic.totalFreeChapters >
																		0 && (
																		<p className="ml-free-note">
																			Bao gồm thêm{' '}
																			{
																				comic.totalFreeChapters
																			}{' '}
																			chương miễn phí · Tổng{' '}
																			{comic.totalChapters}{' '}
																			chương
																		</p>
																	)}
																</div>

																{bookmark && (
																	<div className="ml-reading-status-strip">
																		<Bookmark size={13} />
																		<span>
																			Đang đọc:{' '}
																			<strong>
																				Chương{' '}
																				{
																					bookmark.chapterNumber
																				}
																			</strong>{' '}
																			· Trang{' '}
																			{bookmark.lastReadPage}/
																			{bookmark.totalPages}
																		</span>
																	</div>
																)}

																<div className="ml-unlocked-actions">
																	<Link
																		to={primaryReadUrl}
																		className="ml-resume-btn"
																	>
																		<Play
																			size={14}
																			fill="currentColor"
																		/>
																		{bookmark
																			? `Đọc tiếp Ch. ${bookmark.chapterNumber}`
																			: `Đọc Ch. ${comic.latestUnlockedChapter}`}
																	</Link>
																	<Link
																		to={`/comic/${comic.comicId}`}
																		className="ml-detail-link"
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
											<div className="ml-inline-empty">
												<Unlock size={28} />
												<p>
													Bạn chưa mở khóa chương truyện trả phí nào. Khám
													phá kho truyện online để sưu tầm các bộ truyện
													yêu thích!
												</p>
												<Link
													to="/digital-comics"
													className="ml-btn ml-btn-outline"
												>
													Khám phá truyện online
												</Link>
											</div>
										)
									)}
								</motion.section>
							)}

						{normalizedSearch && !hasAnyVisibleResult && (
							<div className="ml-no-result">
								<Search size={36} />
								<p>
									Không tìm thấy truyện nào khớp với từ khóa &ldquo;{searchQuery}
									&rdquo;
								</p>
								<button
									type="button"
									className="ml-btn ml-btn-outline"
									onClick={() => setSearchQuery('')}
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

export default MyLibraryPage;
