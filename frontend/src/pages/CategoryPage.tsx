import React, { useMemo, useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
	Search,
	X,
	SlidersHorizontal,
	BookOpen,
	ShoppingBag,
	Tag,
	Clock,
	Flame,
	ArrowDownAZ,
	ArrowUpNarrowWide,
	ArrowDownWideNarrow,
	RotateCcw,
} from 'lucide-react';
import ProductList from '../components/common/ProductList';
import { type ComicSummary } from '../types/comicTypes';
import LoadingPage from '../components/common/Loading/LoadingScreen';
import Pagination from '../components/common/Pagination';
import FilterSidebar, { type SortState } from '../components/common/FilterSidebar';
import { selectSingleSort } from '../utils/filterComics';
import logoImage from '../assets/images/logo.avif';

import '../assets/styles/ComicsPage.css';
import '../assets/styles/FilterSidebar.css';
import '../assets/styles/CategoryPage.css';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
const ITEMS_PER_PAGE = 20;
const MAX_PRICE_RANGE = 2000000;
const MOTION_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface FilterState {
	authors: string[];
	genres: string[];
	mediaType: 'all' | 'digital' | 'physical';
	minPrice?: number;
	maxPrice?: number;
	ratingRange: string[];
}

interface RawGenreComic extends Omit<Partial<ComicSummary>, 'isDigital' | 'views'> {
	id: number;
	title: string;
	viewCount?: number | string;
	views?: number | string;
	createdAt?: string;
	isDigital?: boolean | number | string;
}

const INITIAL_SORT: SortState = {
	time: null,
	alpha: null,
	value: null,
};

const CategoryPage: React.FC = () => {
	const { categorySlug } = useParams<{ categorySlug: string }>();

	const [categoryTitle, setCategoryTitle] = useState('Đang tải...');
	const [categoryDescription, setCategoryDescription] = useState('');
	const [allComics, setAllComics] = useState<ComicSummary[]>([]);
	const [searchTerm, setSearchTerm] = useState('');
	const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

	const [sortState, setSortState] = useState<SortState>(INITIAL_SORT);
	const [sortPriority, setSortPriority] = useState<(keyof SortState)[]>([
		'value',
		'time',
		'alpha',
	]);

	const [filters, setFilters] = useState<FilterState>({
		authors: [],
		genres: [],
		mediaType: 'digital',
		minPrice: undefined,
		maxPrice: undefined,
		ratingRange: [],
	});

	const [currentPage, setCurrentPage] = useState(1);
	const [isLoading, setIsLoading] = useState(true);

	const searchInputRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		setIsLoading(true);
		setSearchTerm('');
		setCurrentPage(1);
		const fetchUrl = `${API_URL}/comics/by-genre?genre=${categorySlug}`;

		fetch(fetchUrl)
			.then(async (res) => {
				if (!res.ok) throw new Error(`API Error: ${res.status}`);
				return res.json();
			})
			.then(
				(
					data:
						| RawGenreComic[]
						| { data?: RawGenreComic[]; comics?: RawGenreComic[] },
				) => {
					const displayTitle = categorySlug
						? decodeURIComponent(categorySlug)
								.replace(/-/g, ' ')
								.replace(/^\w/, (c) => c.toUpperCase())
						: 'Thể loại';
					setCategoryTitle(displayTitle);
					setCategoryDescription(
						`Khám phá những bộ truyện đặc sắc thuộc thể loại ${displayTitle} tại StoryVerse.`,
					);

					const comicsRaw = Array.isArray(data)
						? data
						: data.data || data.comics || [];

					const normalizedComics: ComicSummary[] = comicsRaw.map((c) => ({
						...(c as ComicSummary),
						price: Number(c.price || 0),
						views: Number(c.viewCount || c.views || 0),
						averageRating: Number(c.averageRating || 0),
						isDigital:
							c.isDigital === 1 ||
							c.isDigital === true ||
							c.isDigital === 'true',
					}));
					setAllComics(normalizedComics);
				},
			)
			.catch((err: unknown) => {
				console.error('Error fetching category:', err);
				setCategoryTitle('Không tìm thấy');
				setCategoryDescription('Không thể tải dữ liệu cho thể loại này.');
				setAllComics([]);
			})
			.finally(() => setIsLoading(false));
	}, [categorySlug]);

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

	const digitalCount = useMemo(
		() => allComics.filter((c) => c.isDigital).length,
		[allComics],
	);
	const physicalCount = useMemo(
		() => allComics.filter((c) => !c.isDigital).length,
		[allComics],
	);

	const handleMediaTypeChange = (nextMedia: 'digital' | 'physical') => {
		if (filters.mediaType === nextMedia) return;
		setFilters((prev) => ({
			...prev,
			mediaType: nextMedia,
			minPrice: nextMedia === 'digital' ? undefined : prev.minPrice,
			maxPrice: nextMedia === 'digital' ? undefined : prev.maxPrice,
		}));
		setSortState((prev) => ({
			...prev,
			value: null,
		}));
		setCurrentPage(1);
	};

	const handleSortChange = (newSort: SortState, changedCategory?: keyof SortState | 'reset') => {
		setSortState(newSort);
		setCurrentPage(1);

		if (changedCategory === 'reset') {
			setSortPriority(['value', 'time', 'alpha']);
		} else if (changedCategory) {
			setSortPriority((prev) => {
				const newPriority = prev.filter((c) => c !== changedCategory);
				return [changedCategory, ...newPriority];
			});
		}
	};

	const toggleQuickSort = <K extends keyof SortState>(
		key: K,
		value: NonNullable<SortState[K]>,
	) => {
		handleSortChange(selectSingleSort(sortState, key, value), key);
	};

	const handleResetAll = () => {
		setSearchTerm('');
		setFilters((prev) => ({
			authors: [],
			genres: [],
			mediaType: prev.mediaType,
			minPrice: undefined,
			maxPrice: undefined,
			ratingRange: [],
		}));
		handleSortChange(INITIAL_SORT, 'reset');
	};

	const currentComics = useMemo(() => {
		let result = [...allComics];

		if (filters.mediaType === 'digital') {
			result = result.filter((c) => c.isDigital);
		} else if (filters.mediaType === 'physical') {
			result = result.filter((c) => !c.isDigital);
		}

		if (searchTerm.trim() !== '') {
			const lowerTerm = searchTerm.toLowerCase().trim();
			result = result.filter((c) => c.title.toLowerCase().includes(lowerTerm));
		}

		if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
			const min = filters.minPrice !== undefined ? Number(filters.minPrice) : 0;
			const max = filters.maxPrice !== undefined ? Number(filters.maxPrice) : Infinity;
			result = result.filter((c) => {
				const price = Number(c.flashSalePrice ?? c.price);
				return price >= min && price <= max;
			});
		}

		if (filters.authors.length > 0) {
			result = result.filter(
				(c) =>
					c.author &&
					filters.authors.some(
						(author) =>
							author.trim().toLocaleLowerCase('vi') ===
							c.author?.trim().toLocaleLowerCase('vi'),
					),
			);
		}

		if (filters.ratingRange.length > 0) {
			result = result.filter((c) => {
				const rating = c.averageRating || 0;
				return filters.ratingRange.some((range) => {
					if (range === '4-5') return rating >= 4 && rating <= 5;
					if (range === '3-4') return rating >= 3 && rating < 4;
					if (range === '2-3') return rating >= 2 && rating < 3;
					if (range === '1-2') return rating >= 1 && rating < 2;
					return false;
				});
			});
		}

		const parseDate = (dateStr: unknown): number => {
			if (!dateStr) return 0;
			if (dateStr instanceof Date) return dateStr.getTime();
			if (typeof dateStr === 'object') return 0;

			const s = String(dateStr);
			if (s.match(/^\d{1,2}\/\d{1,2}\/\d{4}/)) {
				const [d, m, y] = s.split('/');
				return new Date(Number(y), Number(m) - 1, Number(d)).getTime();
			}
			return new Date(s).getTime() || 0;
		};

		result.sort((a, b) => {
			for (const criteria of sortPriority) {
				let diff = 0;

				if (criteria === 'value' && sortState.value) {
					const pA = Number(a.flashSalePrice ?? a.price ?? 0);
					const pB = Number(b.flashSalePrice ?? b.price ?? 0);
					const vA = Number(a.views || 0);
					const vB = Number(b.views || 0);

					if (sortState.value === 'price-asc') diff = pA - pB;
					else if (sortState.value === 'price-desc') diff = pB - pA;
					else if (sortState.value === 'views-desc') diff = vB - vA;
					else if (sortState.value === 'views-asc') diff = vA - vB;
				}

				if (criteria === 'alpha' && sortState.alpha) {
					const tA = String(a.title || '');
					const tB = String(b.title || '');
					if (sortState.alpha === 'title-asc') diff = tA.localeCompare(tB, 'vi');
					else if (sortState.alpha === 'title-desc') diff = tB.localeCompare(tA, 'vi');
				}

				if (criteria === 'time' && sortState.time) {
					const timeA = parseDate(
						a.updatedAt || (a as ComicSummary & { createdAt?: string }).createdAt,
					);
					const timeB = parseDate(
						b.updatedAt || (b as ComicSummary & { createdAt?: string }).createdAt,
					);
					if (sortState.time === 'newest') diff = timeB - timeA;
					else if (sortState.time === 'oldest') diff = timeA - timeB;
				}

				if (Number.isFinite(diff) && diff !== 0) return diff;
			}
			return 0;
		});

		return result;
	}, [allComics, filters, sortState, sortPriority, searchTerm]);

	const isDigitalMode = filters.mediaType === 'digital';
	const hasPriceRangeFilter =
		!isDigitalMode &&
		((filters.minPrice !== undefined && filters.minPrice > 0) ||
			(filters.maxPrice !== undefined && filters.maxPrice < MAX_PRICE_RANGE));

	const activeFilterCount = useMemo(() => {
		let count = filters.authors.length + filters.ratingRange.length;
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
		<div
			className={`comics-page-wrapper ${
				isDigitalMode ? 'cp-theme-digital' : 'cp-theme-physical'
			}`}
		>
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
						<Tag size={14} />
						<span>THỂ LOẠI TRUYỆN</span>
						<span className="cp-hero-count-pill">
							{isDigitalMode ? `${digitalCount} online` : `${physicalCount} truyện giấy`}
						</span>
					</div>

					<h1 className="hero-title">{categoryTitle}</h1>
					<p className="hero-desc">{categoryDescription}</p>

					<div className="cp-spotlight-search">
						<Search size={19} className="cp-search-icon" />
						<input
							ref={searchInputRef}
							type="text"
							placeholder={`Tìm truyện trong thể loại ${categoryTitle}... (Nhấn / để tìm)`}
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

					<div className="cat-media-switch" role="tablist" aria-label="Chọn định dạng truyện">
						<button
							type="button"
							role="tab"
							aria-selected={isDigitalMode}
							className={`cat-media-btn ${isDigitalMode ? 'active' : ''}`}
							onClick={() => handleMediaTypeChange('digital')}
						>
							{isDigitalMode && (
								<motion.span
									layoutId="cat-media-active-pill"
									className="cat-media-pill"
									transition={{ duration: 0.3, ease: MOTION_EASE }}
								/>
							)}
							<span className="cat-media-btn-inner">
								<BookOpen size={16} />
								<span>Truyện Online</span>
								<span className="cat-media-count">{digitalCount}</span>
							</span>
						</button>

						<button
							type="button"
							role="tab"
							aria-selected={!isDigitalMode}
							className={`cat-media-btn ${!isDigitalMode ? 'active' : ''}`}
							onClick={() => handleMediaTypeChange('physical')}
						>
							{!isDigitalMode && (
								<motion.span
									layoutId="cat-media-active-pill"
									className="cat-media-pill"
									transition={{ duration: 0.3, ease: MOTION_EASE }}
								/>
							)}
							<span className="cat-media-btn-inner">
								<ShoppingBag size={16} />
								<span>Truyện Giấy</span>
								<span className="cat-media-count">{physicalCount}</span>
							</span>
						</button>
					</div>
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
						showPriceFilter={!isDigitalMode}
						sortState={sortState}
						onSortChange={handleSortChange}
						hideGenreFilter={true}
					/>
				</aside>

				<main className="main-content-area">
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
								<span>{currentComics.length}</span>{' '}
								{isDigitalMode ? 'truyện' : 'sản phẩm'}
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

							{isDigitalMode ? (
								<button
									type="button"
									className={`cp-sort-pill ${
										sortState.value === 'views-desc' ? 'active' : ''
									}`}
									onClick={() => toggleQuickSort('value', 'views-desc')}
								>
									<Flame size={14} />
									<span>Xem nhiều</span>
								</button>
							) : (
								<>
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
								</>
							)}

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
							<h3 className="cp-empty-title">
								Không tìm thấy {isDigitalMode ? 'truyện online' : 'truyện giấy'} phù hợp
							</h3>
							<p className="empty-state-text">
								{hasAnyActiveCondition
									? 'Hãy thử đổi từ khóa tìm kiếm hoặc bỏ bớt điều kiện lọc nhé.'
									: `Hiện chưa có ${isDigitalMode ? 'truyện online' : 'truyện giấy'} trong thể loại ${categoryTitle}.`}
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
									showPriceFilter={!isDigitalMode}
									sortState={sortState}
									onSortChange={handleSortChange}
									hideGenreFilter={true}
								/>
							</div>
						</motion.div>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
};

export default CategoryPage;
