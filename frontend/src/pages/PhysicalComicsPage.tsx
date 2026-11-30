import React, { useMemo, useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
	Search,
	X,
	SlidersHorizontal,
	Sparkles,
	ShoppingBag,
	Clock,
	ArrowDownAZ,
	ArrowUpNarrowWide,
	ArrowDownWideNarrow,
	RotateCcw,
} from 'lucide-react';
import { fetchComicCatalog, parseGenres } from '../utils/comicCatalog';
import { filterComics, type FilterState } from '../utils/filterComics';
import ProductList from '../components/common/ProductList';
import { type ComicSummary } from '../types/comicTypes';
import LoadingPage from '../components/common/Loading/LoadingScreen';
import Pagination from '../components/common/Pagination';
import FilterSidebar, { type SortState } from '../components/common/FilterSidebar';
import logoImage from '../assets/images/logo.avif';

import '../assets/styles/ComicsPage.css';
import '../assets/styles/FilterSidebar.css';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
const ITEMS_PER_PAGE = 20;
const MAX_PRICE_RANGE = 2000000;
const MOTION_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const INITIAL_FILTERS: FilterState = {
	authors: [],
	genres: [],
	mediaType: 'physical',
	minPrice: undefined,
	maxPrice: undefined,
	ratingRange: [],
};

const INITIAL_SORT: SortState = {
	time: null,
	alpha: null,
	value: null,
};

const PhysicalComicsPage: React.FC = () => {
	const [allComics, setAllComics] = useState<ComicSummary[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [loadError, setLoadError] = useState('');
	const [searchTerm, setSearchTerm] = useState('');
	const [sortState, setSortState] = useState<SortState>(INITIAL_SORT);
	const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
	const [currentPage, setCurrentPage] = useState(1);
	const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

	const searchInputRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		const controller = new AbortController();
		fetchComicCatalog(API_URL, controller.signal)
			.then((comics) => setAllComics(comics.filter((comic) => comic.isDigital === false)))
			.catch((error: unknown) => {
				if (!controller.signal.aborted) {
					setLoadError(
						error instanceof Error ? error.message : 'Không thể tải danh sách truyện.',
					);
				}
			})
			.finally(() => {
				if (!controller.signal.aborted) setIsLoading(false);
			});
		return () => controller.abort();
	}, []);

	useEffect(() => {
		const handleShortcut = (e: KeyboardEvent) => {
			if (
				e.key === '/' &&
				document.activeElement?.tagName !== 'INPUT' &&
				document.activeElement?.tagName !== 'TEXTAREA'
			) {
				e.preventDefault();
				searchInputRef.current?.focus();
			}
		};
		window.addEventListener('keydown', handleShortcut);
		return () => window.removeEventListener('keydown', handleShortcut);
	}, []);

	const popularGenres = useMemo(() => {
		const freq = new Map<string, number>();
		allComics.forEach((comic) => {
			parseGenres(comic.genres).forEach((g) => {
				const name = g.name.trim();
				if (name) freq.set(name, (freq.get(name) || 0) + 1);
			});
		});
		return Array.from(freq.entries())
			.sort((a, b) => b[1] - a[1])
			.slice(0, 8)
			.map(([name]) => name);
	}, [allComics]);

	const handleSortChange = (newSort: SortState) => {
		setSortState(newSort);
		setCurrentPage(1);
	};

	const toggleQuickSort = <K extends keyof SortState>(
		key: K,
		value: NonNullable<SortState[K]>,
	) => {
		setSortState((prev) => ({
			...prev,
			[key]: prev[key] === value ? null : value,
		}));
		setCurrentPage(1);
	};

	const toggleQuickGenre = (genre: string) => {
		setFilters((prev) => ({
			...prev,
			genres: prev.genres.includes(genre)
				? prev.genres.filter((g) => g !== genre)
				: [...prev.genres, genre],
		}));
		setCurrentPage(1);
	};

	const handleResetAll = () => {
		setSearchTerm('');
		setFilters(INITIAL_FILTERS);
		setSortState(INITIAL_SORT);
		setCurrentPage(1);
	};

	const currentComics = useMemo(
		() => filterComics(allComics, filters, sortState, searchTerm),
		[allComics, filters, sortState, searchTerm],
	);

	const hasPriceRangeFilter =
		(filters.minPrice !== undefined && filters.minPrice > 0) ||
		(filters.maxPrice !== undefined && filters.maxPrice < MAX_PRICE_RANGE);

	const activeFilterCount = useMemo(() => {
		let count =
			filters.genres.length + filters.authors.length + filters.ratingRange.length;
		if (hasPriceRangeFilter) count += 1;
		if (sortState.time) count += 1;
		if (sortState.alpha) count += 1;
		if (sortState.value) count += 1;
		return count;
	}, [filters, sortState, hasPriceRangeFilter]);

	const hasAnyActiveCondition = activeFilterCount > 0 || searchTerm.trim() !== '';

	const indexOfLastItem = currentPage * ITEMS_PER_PAGE;
	const indexOfFirstItem = indexOfLastItem - ITEMS_PER_PAGE;
	const currentItems = currentComics.slice(indexOfFirstItem, indexOfLastItem);
	const totalPages = Math.ceil(currentComics.length / ITEMS_PER_PAGE);

	const handlePageChange = (page: number) => {
		setCurrentPage(page);
		window.scrollTo({ top: 0, behavior: 'smooth' });
	};

	if (isLoading) return <LoadingPage />;

	return (
		<div className="comics-page-wrapper cp-theme-physical">
			<section className="comics-hero">
				<div className="cp-hero-glow cp-hero-glow-1" aria-hidden="true" />
				<div className="cp-hero-glow cp-hero-glow-2" aria-hidden="true" />

				<motion.div
					className="cp-hero-inner"
					initial={{ opacity: 0, y: 18 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.45, ease: MOTION_EASE }}
				>
					<div className="cp-hero-eyebrow">
						<ShoppingBag size={15} />
						<span>ẤN PHẨM SƯU TẦM • BẢN IN CAO CẤP</span>
						<span className="cp-hero-count-pill">{allComics.length} ấn phẩm</span>
					</div>

					<h1 className="hero-title">Truyện Tranh Giấy</h1>
					<p className="hero-desc">
						Sở hữu những ấn phẩm truyện tranh độc quyền, giấy in sắc nét và quà tặng đi
						kèm dành cho nhà sưu tầm.
					</p>

					<div className="cp-spotlight-search">
						<Search size={19} className="cp-search-icon" />
						<input
							ref={searchInputRef}
							type="text"
							placeholder="Tìm nhanh tên bộ truyện giấy cần mua... (Nhấn / để tìm)"
							value={searchTerm}
							onChange={(e) => {
								setSearchTerm(e.target.value);
								setCurrentPage(1);
							}}
						/>
						{searchTerm ? (
							<button
								type="button"
								className="cp-search-clear"
								onClick={() => {
									setSearchTerm('');
									setCurrentPage(1);
									searchInputRef.current?.focus();
								}}
								aria-label="Xóa từ khóa tìm kiếm"
							>
								<X size={16} />
							</button>
						) : (
							<kbd className="cp-search-kbd">/</kbd>
						)}
					</div>

					{popularGenres.length > 0 && (
						<div className="cp-quick-genres" aria-label="Thể loại nổi bật">
							<span className="cp-quick-genres-label">
								<Sparkles size={13} /> Phổ biến:
							</span>
							{popularGenres.map((genre) => {
								const isSelected = filters.genres.includes(genre);
								return (
									<button
										key={genre}
										type="button"
										className={`cp-genre-pill ${isSelected ? 'active' : ''}`}
										onClick={() => toggleQuickGenre(genre)}
									>
										{genre}
									</button>
								);
							})}
						</div>
					)}
				</motion.div>
			</section>

			<div className="comics-layout">
				<aside className="filter-sidebar-wrapper">
					<FilterSidebar
						filters={filters}
						onFilterChange={(newFilters) => {
							setFilters(newFilters);
							setCurrentPage(1);
						}}
						showPriceFilter={true}
						sortState={sortState}
						onSortChange={handleSortChange}
					/>
				</aside>

				<main className="main-content-area">
					{loadError && (
						<div className="cp-error-banner" role="alert">
							<span>{loadError}</span>
							<button type="button" onClick={() => window.location.reload()}>
								Thử lại
							</button>
						</div>
					)}

					<div className="cp-toolbar">
						<div className="cp-toolbar-left">
							<button
								type="button"
								className="cp-mobile-filter-btn"
								onClick={() => setIsMobileFilterOpen(true)}
							>
								<SlidersHorizontal size={16} />
								<span>Bộ lọc</span>
								{activeFilterCount > 0 && (
									<span className="cp-mobile-badge">{activeFilterCount}</span>
								)}
							</button>

							<div className="results-count">
								Hiển thị <span>{currentItems.length}</span> /{' '}
								<span>{currentComics.length}</span> sản phẩm
							</div>
						</div>

						<div className="cp-quick-sorts" aria-label="Sắp xếp nhanh">
							<button
								type="button"
								className={`cp-sort-pill ${sortState.time === 'newest' ? 'active' : ''}`}
								onClick={() => toggleQuickSort('time', 'newest')}
							>
								<Clock size={14} />
								<span>Mới nhất</span>
							</button>
							<button
								type="button"
								className={`cp-sort-pill ${
									sortState.value === 'price-asc' ? 'active' : ''
								}`}
								onClick={() => toggleQuickSort('value', 'price-asc')}
							>
								<ArrowUpNarrowWide size={14} />
								<span>Giá thấp</span>
							</button>
							<button
								type="button"
								className={`cp-sort-pill ${
									sortState.value === 'price-desc' ? 'active' : ''
								}`}
								onClick={() => toggleQuickSort('value', 'price-desc')}
							>
								<ArrowDownWideNarrow size={14} />
								<span>Giá cao</span>
							</button>
							<button
								type="button"
								className={`cp-sort-pill ${
									sortState.alpha === 'title-asc' ? 'active' : ''
								}`}
								onClick={() => toggleQuickSort('alpha', 'title-asc')}
							>
								<ArrowDownAZ size={14} />
								<span>A → Z</span>
							</button>
						</div>
					</div>

					{hasAnyActiveCondition && (
						<div className="cp-active-chips">
							{searchTerm.trim() !== '' && (
								<button
									type="button"
									className="cp-chip"
									onClick={() => {
										setSearchTerm('');
										setCurrentPage(1);
									}}
								>
									<span>Tìm: &ldquo;{searchTerm.trim()}&rdquo;</span>
									<X size={13} />
								</button>
							)}
							{hasPriceRangeFilter && (
								<button
									type="button"
									className="cp-chip"
									onClick={() => {
										setFilters((prev) => ({
											...prev,
											minPrice: undefined,
											maxPrice: undefined,
										}));
										setCurrentPage(1);
									}}
								>
									<span>
										Giá: {(filters.minPrice || 0).toLocaleString('vi-VN')}đ –{' '}
										{(filters.maxPrice ?? MAX_PRICE_RANGE).toLocaleString(
											'vi-VN',
										)}
										đ
									</span>
									<X size={13} />
								</button>
							)}
							{filters.genres.map((genre) => (
								<button
									key={`g-${genre}`}
									type="button"
									className="cp-chip"
									onClick={() => toggleQuickGenre(genre)}
								>
									<span>Thể loại: {genre}</span>
									<X size={13} />
								</button>
							))}
							{filters.authors.map((author) => (
								<button
									key={`a-${author}`}
									type="button"
									className="cp-chip"
									onClick={() => {
										setFilters((prev) => ({
											...prev,
											authors: prev.authors.filter((a) => a !== author),
										}));
										setCurrentPage(1);
									}}
								>
									<span>Tác giả: {author}</span>
									<X size={13} />
								</button>
							))}
							{filters.ratingRange.map((rating) => (
								<button
									key={`r-${rating}`}
									type="button"
									className="cp-chip"
									onClick={() => {
										setFilters((prev) => ({
											...prev,
											ratingRange: prev.ratingRange.filter((r) => r !== rating),
										}));
										setCurrentPage(1);
									}}
								>
									<span>Đánh giá: {rating} ★</span>
									<X size={13} />
								</button>
							))}
							<button
								type="button"
								className="cp-chip-reset"
								onClick={handleResetAll}
							>
								<RotateCcw size={13} />
								<span>Xóa tất cả</span>
							</button>
						</div>
					)}

					{currentItems.length > 0 ? (
						<>
							<ProductList comics={currentItems} />

							{totalPages > 1 && (
								<div className="pagination-container">
									<Pagination
										currentPage={currentPage}
										totalPages={totalPages}
										onPageChange={handlePageChange}
									/>
								</div>
							)}
						</>
					) : (
						<div className="empty-state-container">
							<img src={logoImage} alt="Không có kết quả" className="cp-empty-logo" />
							<h3 className="cp-empty-title">Không tìm thấy ấn phẩm phù hợp</h3>
							<p className="empty-state-text">
								Hãy thử đổi từ khóa tìm kiếm, nới rộng khoảng giá hoặc xóa bớt bộ
								lọc nhé.
							</p>
							{hasAnyActiveCondition && (
								<button
									type="button"
									className="cp-empty-reset-btn"
									onClick={handleResetAll}
								>
									<RotateCcw size={15} />
									<span>Xóa bộ lọc & Xem tất cả</span>
								</button>
							)}
						</div>
					)}
				</main>
			</div>

			<AnimatePresence>
				{isMobileFilterOpen && (
					<motion.div
						className="cp-drawer-backdrop"
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						onClick={() => setIsMobileFilterOpen(false)}
					>
						<motion.div
							className="cp-drawer-panel"
							initial={{ x: '-100%' }}
							animate={{ x: 0 }}
							exit={{ x: '-100%' }}
							transition={{ duration: 0.28, ease: MOTION_EASE }}
							onClick={(e) => e.stopPropagation()}
						>
							<div className="cp-drawer-top">
								<span>Bộ lọc tìm kiếm</span>
								<button
									type="button"
									className="cp-drawer-close"
									onClick={() => setIsMobileFilterOpen(false)}
									aria-label="Đóng bộ lọc"
								>
									<X size={18} />
								</button>
							</div>
							<div className="cp-drawer-body">
								<FilterSidebar
									filters={filters}
									onFilterChange={(newFilters) => {
										setFilters(newFilters);
										setCurrentPage(1);
									}}
									showPriceFilter={true}
									sortState={sortState}
									onSortChange={handleSortChange}
								/>
							</div>
						</motion.div>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
};

export default PhysicalComicsPage;
