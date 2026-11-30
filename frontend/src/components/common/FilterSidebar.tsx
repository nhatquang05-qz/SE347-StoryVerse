import React, { useState, useEffect, useMemo } from 'react';
import { fetchComicCatalog } from '../../utils/comicCatalog';
import {
	SlidersHorizontal,
	RotateCcw,
	Star,
	ChevronDown,
	Search,
	X,
	Check,
} from 'lucide-react';
import '../../assets/styles/FilterSidebar.css';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

interface FilterState {
	authors: string[];
	genres: string[];
	mediaType: 'all' | 'digital' | 'physical';
	minPrice?: number;
	maxPrice?: number;
	ratingRange: string[];
}

export interface SortState {
	time: 'newest' | 'oldest' | null;
	alpha: 'title-asc' | 'title-desc' | null;
	value: 'price-asc' | 'price-desc' | 'views-desc' | 'views-asc' | null;
}

interface FilterSidebarProps {
	filters: FilterState;
	onFilterChange: (newFilters: FilterState) => void;
	showPriceFilter: boolean;
	sortState: SortState;
	onSortChange: (newSortState: SortState, changedCategory?: keyof SortState | 'reset') => void;
	hideGenreFilter?: boolean;
}

interface GenreApiItem {
	name?: string;
}

type SectionKey = 'sort' | 'rating' | 'price' | 'genres' | 'authors';

const RATING_OPTIONS = [
	{ value: '4-5', label: '4 - 5' },
	{ value: '3-4', label: '3 - 4' },
	{ value: '2-3', label: '2 - 3' },
	{ value: '1-2', label: '1 - 2' },
];

const FilterSidebar: React.FC<FilterSidebarProps> = ({
	filters,
	onFilterChange,
	showPriceFilter,
	sortState,
	onSortChange,
	hideGenreFilter = false,
}) => {
	const [allGenres, setAllGenres] = useState<string[]>([]);
	const [allAuthors, setAllAuthors] = useState<string[]>([]);
	const [genreQuery, setGenreQuery] = useState('');
	const [authorQuery, setAuthorQuery] = useState('');
	const [openSections, setOpenSections] = useState<Record<SectionKey, boolean>>({
		sort: true,
		rating: true,
		price: true,
		genres: true,
		authors: false,
	});

	const MIN_GAP = 50000;
	const MAX_RANGE = 2000000;

	useEffect(() => {
		fetch(`${API_URL}/comics/system/genres`)
			.then((res) => res.json())
			.then((responseData: GenreApiItem[] | { data?: GenreApiItem[] }) => {
				const genresData = Array.isArray(responseData)
					? responseData
					: responseData.data || [];
				if (Array.isArray(genresData)) {
					const names = genresData
						.map((g) => g.name)
						.filter((name): name is string => typeof name === 'string' && name.trim() !== '')
						.sort((a, b) => a.localeCompare(b, 'vi'));
					setAllGenres(names);
				} else {
					setAllGenres([]);
				}
			})
			.catch(() => setAllGenres([]));

		fetchComicCatalog(API_URL)
			.then((comicsArray) => {
				const uniqueAuthors = Array.from(
					new Set(
						comicsArray
							.map((comic) => comic.author)
							.filter(
								(author): author is string =>
									typeof author === 'string' && author.trim() !== '',
							),
					),
				).sort((a, b) => a.localeCompare(b, 'vi'));

				setAllAuthors(uniqueAuthors);
			})
			.catch(() => setAllAuthors([]));
	}, []);

	const toggleSection = (key: SectionKey) => {
		setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
	};

	const filteredGenres = useMemo(() => {
		const q = genreQuery.trim().toLowerCase();
		if (!q) return allGenres;
		return allGenres.filter((g) => g.toLowerCase().includes(q));
	}, [allGenres, genreQuery]);

	const filteredAuthors = useMemo(() => {
		const q = authorQuery.trim().toLowerCase();
		if (!q) return allAuthors;
		return allAuthors.filter((a) => a.toLowerCase().includes(q));
	}, [allAuthors, authorQuery]);

	const activeCount = useMemo(() => {
		let count = 0;
		count += filters.genres.length;
		count += filters.authors.length;
		count += filters.ratingRange.length;
		if (
			showPriceFilter &&
			((filters.minPrice !== undefined && filters.minPrice > 0) ||
				(filters.maxPrice !== undefined && filters.maxPrice < MAX_RANGE))
		) {
			count += 1;
		}
		if (sortState.time) count += 1;
		if (sortState.alpha) count += 1;
		if (sortState.value) count += 1;
		return count;
	}, [filters, sortState, showPriceFilter]);

	const handleGenreToggle = (genre: string) => {
		const newGenres = filters.genres.includes(genre)
			? filters.genres.filter((g) => g !== genre)
			: [...filters.genres, genre];
		onFilterChange({ ...filters, genres: newGenres });
	};

	const handleAuthorToggle = (author: string) => {
		const newAuthors = filters.authors.includes(author)
			? filters.authors.filter((a) => a !== author)
			: [...filters.authors, author];
		onFilterChange({ ...filters, authors: newAuthors });
	};

	const handleRangeChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'min' | 'max') => {
		const value = parseInt(e.target.value, 10);
		const minVal = filters.minPrice || 0;
		const maxVal = filters.maxPrice ?? MAX_RANGE;

		if (type === 'min') {
			if (value <= maxVal - MIN_GAP) onFilterChange({ ...filters, minPrice: value });
		} else {
			if (value >= minVal + MIN_GAP) onFilterChange({ ...filters, maxPrice: value });
		}
	};

	const handleRatingToggle = (range: string) => {
		const currentRatings = filters.ratingRange || [];
		const newRatings = currentRatings.includes(range)
			? currentRatings.filter((r) => r !== range)
			: [...currentRatings, range];

		onFilterChange({ ...filters, ratingRange: newRatings });
	};

	const handleSortToggle = <K extends keyof SortState>(
		category: K,
		value: NonNullable<SortState[K]>,
	) => {
		if (sortState[category] === value) {
			onSortChange({ ...sortState, [category]: null }, category);
		} else {
			onSortChange({ ...sortState, [category]: value }, category);
		}
	};

	const minPercent = ((filters.minPrice || 0) / MAX_RANGE) * 100;
	const maxPercent = ((filters.maxPrice ?? MAX_RANGE) / MAX_RANGE) * 100;

	const handleReset = () => {
		setGenreQuery('');
		setAuthorQuery('');
		onFilterChange({
			authors: [],
			genres: [],
			mediaType: filters.mediaType,
			minPrice: undefined,
			maxPrice: undefined,
			ratingRange: [],
		});
		onSortChange(
			{
				time: null,
				alpha: null,
				value: null,
			},
			'reset',
		);
	};

	const formatPrice = (price?: number) => {
		return price ? price.toLocaleString('vi-VN') + 'đ' : '0đ';
	};

	const isDigital = filters.mediaType === 'digital';
	const sortActiveCount = [sortState.time, sortState.alpha, sortState.value].filter(Boolean).length;

	return (
		<aside className="filter-sidebar">
			<div className="filter-sidebar-header">
				<h2>
					<SlidersHorizontal size={17} />
					<span>Bộ lọc</span>
					{activeCount > 0 && <span className="fs-active-badge">{activeCount}</span>}
				</h2>
				<button
					type="button"
					onClick={handleReset}
					className="reset-btn"
					disabled={activeCount === 0}
				>
					<RotateCcw size={13} />
					<span>Đặt lại</span>
				</button>
			</div>

			<div className="filter-sidebar-content">
				{/* Sắp xếp */}
				<div className="sidebar-section">
					<button
						type="button"
						className="fs-section-trigger"
						onClick={() => toggleSection('sort')}
						aria-expanded={openSections.sort}
					>
						<span className="fs-section-title">
							Sắp xếp theo
							{sortActiveCount > 0 && (
								<span className="fs-section-count">{sortActiveCount}</span>
							)}
						</span>
						<ChevronDown
							size={16}
							className={`fs-chevron ${openSections.sort ? 'open' : ''}`}
						/>
					</button>

					{openSections.sort && (
						<div className="fs-section-body">
							<div className="sidebar-subtitle">Thời gian</div>
							<div className="fs-pill-grid">
								<button
									type="button"
									className={`fs-pill-btn ${sortState.time === 'newest' ? 'active' : ''}`}
									onClick={() => handleSortToggle('time', 'newest')}
								>
									Mới nhất
								</button>
								<button
									type="button"
									className={`fs-pill-btn ${sortState.time === 'oldest' ? 'active' : ''}`}
									onClick={() => handleSortToggle('time', 'oldest')}
								>
									Cũ nhất
								</button>
							</div>

							<div className="sidebar-subtitle">Tên truyện</div>
							<div className="fs-pill-grid">
								<button
									type="button"
									className={`fs-pill-btn ${sortState.alpha === 'title-asc' ? 'active' : ''}`}
									onClick={() => handleSortToggle('alpha', 'title-asc')}
								>
									A → Z
								</button>
								<button
									type="button"
									className={`fs-pill-btn ${sortState.alpha === 'title-desc' ? 'active' : ''}`}
									onClick={() => handleSortToggle('alpha', 'title-desc')}
								>
									Z → A
								</button>
							</div>

							{(showPriceFilter || isDigital) && (
								<>
									<div className="sidebar-subtitle">
										{showPriceFilter ? 'Giá bán' : 'Lượt xem'}
									</div>
									<div className="fs-pill-grid">
										{showPriceFilter ? (
											<>
												<button
													type="button"
													className={`fs-pill-btn ${
														sortState.value === 'price-asc' ? 'active' : ''
													}`}
													onClick={() =>
														handleSortToggle('value', 'price-asc')
													}
												>
													Thấp → Cao
												</button>
												<button
													type="button"
													className={`fs-pill-btn ${
														sortState.value === 'price-desc' ? 'active' : ''
													}`}
													onClick={() =>
														handleSortToggle('value', 'price-desc')
													}
												>
													Cao → Thấp
												</button>
											</>
										) : (
											<>
												<button
													type="button"
													className={`fs-pill-btn ${
														sortState.value === 'views-desc' ? 'active' : ''
													}`}
													onClick={() =>
														handleSortToggle('value', 'views-desc')
													}
												>
													Cao nhất
												</button>
												<button
													type="button"
													className={`fs-pill-btn ${
														sortState.value === 'views-asc' ? 'active' : ''
													}`}
													onClick={() =>
														handleSortToggle('value', 'views-asc')
													}
												>
													Thấp nhất
												</button>
											</>
										)}
									</div>
								</>
							)}
						</div>
					)}
				</div>

				{/* Đánh giá */}
				<div className="sidebar-section">
					<button
						type="button"
						className="fs-section-trigger"
						onClick={() => toggleSection('rating')}
						aria-expanded={openSections.rating}
					>
						<span className="fs-section-title">
							Đánh giá
							{filters.ratingRange.length > 0 && (
								<span className="fs-section-count">
									{filters.ratingRange.length}
								</span>
							)}
						</span>
						<ChevronDown
							size={16}
							className={`fs-chevron ${openSections.rating ? 'open' : ''}`}
						/>
					</button>

					{openSections.rating && (
						<div className="fs-section-body">
							<div className="fs-pill-grid">
								{RATING_OPTIONS.map((opt) => {
									const isSelected = filters.ratingRange.includes(opt.value);
									return (
										<button
											key={opt.value}
											type="button"
											className={`fs-pill-btn fs-rating-pill ${isSelected ? 'active' : ''}`}
											onClick={() => handleRatingToggle(opt.value)}
										>
											<span>{opt.label}</span>
											<Star size={13} fill="#f59e0b" color="#f59e0b" />
										</button>
									);
								})}
							</div>
						</div>
					)}
				</div>

				{/* Khoảng giá */}
				{showPriceFilter && (
					<div className="sidebar-section">
						<button
							type="button"
							className="fs-section-trigger"
							onClick={() => toggleSection('price')}
							aria-expanded={openSections.price}
						>
							<span className="fs-section-title">Khoảng giá</span>
							<ChevronDown
								size={16}
								className={`fs-chevron ${openSections.price ? 'open' : ''}`}
							/>
						</button>

						{openSections.price && (
							<div className="fs-section-body">
								<div className="price-slider-wrapper">
									<div className="price-slider-container">
										<div className="slider-track" />
										<div
											className="slider-range"
											style={{
												left: `${minPercent}%`,
												width: `${maxPercent - minPercent}%`,
											}}
										/>
										<input
											type="range"
											min="0"
											max={MAX_RANGE}
											step="50000"
											value={filters.minPrice || 0}
											onChange={(e) => handleRangeChange(e, 'min')}
											className="range-input"
											aria-label="Giá tối thiểu"
										/>
										<input
											type="range"
											min="0"
											max={MAX_RANGE}
											step="50000"
											value={filters.maxPrice ?? MAX_RANGE}
											onChange={(e) => handleRangeChange(e, 'max')}
											className="range-input"
											aria-label="Giá tối đa"
										/>
									</div>
									<div className="price-values">
										<span>{formatPrice(filters.minPrice || 0)}</span>
										<span className="fs-price-dash">—</span>
										<span>{formatPrice(filters.maxPrice ?? MAX_RANGE)}</span>
									</div>
								</div>
							</div>
						)}
					</div>
				)}

				{/* Thể loại */}
				{!hideGenreFilter && (
					<div className="sidebar-section">
						<button
							type="button"
							className="fs-section-trigger"
							onClick={() => toggleSection('genres')}
							aria-expanded={openSections.genres}
						>
							<span className="fs-section-title">
								Thể loại
								{filters.genres.length > 0 && (
									<span className="fs-section-count">{filters.genres.length}</span>
								)}
							</span>
							<ChevronDown
								size={16}
								className={`fs-chevron ${openSections.genres ? 'open' : ''}`}
							/>
						</button>

						{openSections.genres && (
							<div className="fs-section-body">
								{allGenres.length > 6 && (
									<div className="fs-mini-search">
										<Search size={14} className="fs-mini-search-icon" />
										<input
											type="text"
											placeholder="Tìm nhanh thể loại..."
											value={genreQuery}
											onChange={(e) => setGenreQuery(e.target.value)}
										/>
										{genreQuery && (
											<button
												type="button"
												className="fs-mini-clear"
												onClick={() => setGenreQuery('')}
												aria-label="Xóa tìm thể loại"
											>
												<X size={13} />
											</button>
										)}
									</div>
								)}

								<div className="fs-tag-cloud">
									{filteredGenres.length > 0 ? (
										filteredGenres.map((genre) => {
											const isSelected = filters.genres.includes(genre);
											return (
												<button
													key={genre}
													type="button"
													className={`fs-tag-chip ${isSelected ? 'active' : ''}`}
													onClick={() => handleGenreToggle(genre)}
												>
													{isSelected && <Check size={12} />}
													<span>{genre}</span>
												</button>
											);
										})
									) : (
										<p className="fs-empty-hint">
											{allGenres.length === 0
												? 'Đang tải thể loại...'
												: 'Không có thể loại khớp.'}
										</p>
									)}
								</div>
							</div>
						)}
					</div>
				)}

				{/* Tác giả */}
				<div className="sidebar-section">
					<button
						type="button"
						className="fs-section-trigger"
						onClick={() => toggleSection('authors')}
						aria-expanded={openSections.authors}
					>
						<span className="fs-section-title">
							Tác giả
							{filters.authors.length > 0 && (
								<span className="fs-section-count">{filters.authors.length}</span>
							)}
						</span>
						<ChevronDown
							size={16}
							className={`fs-chevron ${openSections.authors ? 'open' : ''}`}
						/>
					</button>

					{openSections.authors && (
						<div className="fs-section-body">
							{allAuthors.length > 6 && (
								<div className="fs-mini-search">
									<Search size={14} className="fs-mini-search-icon" />
									<input
										type="text"
										placeholder="Tìm nhanh tác giả..."
										value={authorQuery}
										onChange={(e) => setAuthorQuery(e.target.value)}
									/>
									{authorQuery && (
										<button
											type="button"
											className="fs-mini-clear"
											onClick={() => setAuthorQuery('')}
											aria-label="Xóa tìm tác giả"
										>
											<X size={13} />
										</button>
									)}
								</div>
							)}

							<div className="checkbox-list fs-author-scroll">
								{filteredAuthors.length > 0 ? (
									filteredAuthors.map((author) => (
										<label key={author} className="checkbox-item">
											<input
												type="checkbox"
												checked={filters.authors.includes(author)}
												onChange={() => handleAuthorToggle(author)}
											/>
											<span className="fs-checkbox-label">{author}</span>
										</label>
									))
								) : (
									<p className="fs-empty-hint">
										{allAuthors.length === 0
											? 'Đang tải tác giả...'
											: 'Không có tác giả khớp.'}
									</p>
								)}
							</div>
						</div>
					)}
				</div>
			</div>
		</aside>
	);
};

export default FilterSidebar;
