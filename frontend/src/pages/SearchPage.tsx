import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductList from '../components/common/ProductList';
import { type ComicSummary } from '../types/comicTypes';
import LoadingPage from '../components/common/Loading/LoadingScreen';
import FilterSidebar, { type SortState } from '../components/common/FilterSidebar';
import Pagination from '../components/common/Pagination';
import '../assets/styles/FilterSidebar.css';
import '../assets/styles/SearchPage.css';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
const ITEMS_PER_PAGE = 20;

interface FilterState {
	authors: string[];
	genres: string[];
	mediaType: 'all' | 'digital' | 'physical';
	minPrice?: number;
	maxPrice?: number;
	ratingRange: string[];
}

const SearchPage: React.FC = () => {
	const [searchParams] = useSearchParams();
	const query = searchParams.get('q') || '';
	const initialMediaType = (searchParams.get('type') as any) || 'physical';

	const [allComics, setAllComics] = useState<ComicSummary[]>([]);
	const [isLoading, setIsLoading] = useState(true);

	const [sortState, setSortState] = useState<SortState>({
		time: null,
		alpha: null,
		value: null,
	});

	const [sortPriority, setSortPriority] = useState<(keyof SortState)[]>([
		'value',
		'time',
		'alpha',
	]);

	const [filters, setFilters] = useState<FilterState>({
		authors: [],
		genres: [],
		mediaType: 'all',
		minPrice: undefined,
		maxPrice: undefined,
		ratingRange: [],
	});

	const [currentPage, setCurrentPage] = useState(1);

	useEffect(() => {
		const fetchSearchResults = async () => {
			setIsLoading(true);
			try {
				let fetchUrl = '';

				if (!query || query.trim() === '') {
					fetchUrl = `${API_URL}/comics`;
				} else {
					fetchUrl = `${API_URL}/comics/search?q=${encodeURIComponent(query)}`;
				}

				const response = await fetch(fetchUrl);

				if (!response.ok) {
					if (response.status === 404) {
						setAllComics([]);
						return;
					}
					throw new Error('Network response was not ok');
				}

				const data = await response.json();

				const comicsRaw = Array.isArray(data) ? data : data.data || [];

				const normalizedComics = comicsRaw.map((c: any) => ({
					...c,
					price: Number(c.price || 0),
					views: Number(c.viewCount || c.views || 0),
					averageRating: Number(c.averageRating || 0),
					isDigital: c.isDigital === 1 || c.isDigital === true || c.isDigital === 'true',
				}));
				setAllComics(normalizedComics);
			} catch (error) {
				console.error('Error fetching search results:', error);
				setAllComics([]);
			} finally {
				setIsLoading(false);
			}
		};

		fetchSearchResults();
	}, [query]);

	useEffect(() => {
		if (initialMediaType === 'digital' || initialMediaType === 'physical') {
			setFilters((prev) => ({ ...prev, mediaType: initialMediaType }));
		}
	}, [initialMediaType]);

	const handleSortChange = (newSort: SortState, changedCategory?: keyof SortState | 'reset') => {
		setSortState(newSort);
		setCurrentPage(1);
		if (changedCategory === 'reset') {
			setSortPriority(['value', 'time', 'alpha']);
		} else if (changedCategory) {
			setSortPriority((prev) => [
				changedCategory,
				...prev.filter((c) => c !== changedCategory),
			]);
		}
	};

	const currentComics = useMemo(() => {
		let result = [...allComics];

		if (filters.mediaType !== 'all') {
			result = result.filter((c) =>
				filters.mediaType === 'digital' ? c.isDigital : !c.isDigital,
			);
		}

		if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
			const min = filters.minPrice !== undefined ? Number(filters.minPrice) : 0;
			const max = filters.maxPrice !== undefined ? Number(filters.maxPrice) : Infinity;
			result = result.filter((c) => {
				const price = Number(c.price);
				return price >= min && price <= max;
			});
		}

		if (filters.authors.length > 0) {
			result = result.filter((c) => c.author && filters.authors.includes(c.author));
		}

		if (filters.genres.length > 0) {
			result = result.filter((c) => {
				if (!c.genres) return false;
				const comicGenres = Array.isArray(c.genres)
					? c.genres.map((g: any) =>
							(typeof g === 'string' ? g : g.name).toLowerCase().trim(),
						)
					: (typeof c.genres === 'string' ? (c.genres as string).split(',') : []).map(
							(s) => s.toLowerCase().trim(),
						);

				return filters.genres.some((fg) => comicGenres.includes(fg.toLowerCase().trim()));
			});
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

		const parseDate = (dateStr: any) => {
			if (!dateStr) return 0;
			if (dateStr instanceof Date) return dateStr.getTime();
			const s = String(dateStr);
			if (s.match(/^\d{1,2}\/\d{1,2}\/\d{4}/)) {
				const [d, m, y] = s.split('/');
				return new Date(Number(y), Number(m) - 1, Number(d)).getTime();
			}
			return new Date(s).getTime();
		};

		result.sort((a, b) => {
			for (const criteria of sortPriority) {
				let diff = 0;
				if (criteria === 'value' && sortState.value) {
					const pA = Number(a.price || 0);
					const pB = Number(b.price || 0);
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
					const timeA = parseDate(a.updatedAt || (a as any).createdAt);
					const timeB = parseDate(b.updatedAt || (b as any).createdAt);
					if (sortState.time === 'newest') diff = timeB - timeA;
					else if (sortState.time === 'oldest') diff = timeA - timeB;
				}

				if (diff !== 0) return diff;
			}
			return 0;
		});

		return result;
	}, [allComics, filters, sortState, sortPriority]);

	const indexOfLastItem = currentPage * ITEMS_PER_PAGE;
	const indexOfFirstItem = indexOfLastItem - ITEMS_PER_PAGE;
	const currentItems = currentComics.slice(indexOfFirstItem, indexOfLastItem);
	const totalPages = Math.ceil(currentComics.length / ITEMS_PER_PAGE);

	if (isLoading) return <LoadingPage />;

	return (
		<div className="search-page-layout">
			<div className="category-header">
				<div className="search-header-left">
					<h1>{query ? `Kết quả: "${query}"` : 'Khám phá truyện'}</h1>
					<span className="result-count">{currentComics.length} kết quả</span>
				</div>

				<div className="search-tabs">
					<button
						className={`search-tab-btn ${filters.mediaType === 'physical' ? 'active' : ''}`}
						onClick={() => {
							setFilters({ ...filters, mediaType: 'physical' });
							setSortState((prev) => ({ ...prev, value: null }));
							setCurrentPage(1);
						}}
					>
						Truyện giấy
					</button>
					<button
						className={`search-tab-btn ${filters.mediaType === 'digital' ? 'active' : ''}`}
						onClick={() => {
							setFilters({ ...filters, mediaType: 'digital' });
							setSortState((prev) => ({ ...prev, value: null }));
							setCurrentPage(1);
						}}
					>
						Truyện online
					</button>
				</div>
			</div>

			<div className="search-container">
				<div className="main-content">
					{currentItems.length > 0 ? (
						<>
							<ProductList comics={currentItems} />
							{totalPages > 1 && (
								<div
									style={{
										marginTop: '20px',
										display: 'flex',
										justifyContent: 'center',
									}}
								>
									<Pagination
										currentPage={currentPage}
										totalPages={totalPages}
										onPageChange={(page) => setCurrentPage(page)}
									/>
								</div>
							)}
						</>
					) : (
						<div className="empty-state">
							<img
								src="https://cdn-icons-png.flaticon.com/512/7486/7486754.png"
								alt="Not found"
								style={{ width: '80px', opacity: 0.6, marginBottom: '10px' }}
							/>
							<h2>Không tìm thấy kết quả nào</h2>
							<p>Hãy thử từ khóa khác hoặc điều chỉnh bộ lọc.</p>
						</div>
					)}
				</div>

				<div className="sidebar-wrapper">
					<FilterSidebar
						filters={filters}
						onFilterChange={(newFilters) => {
							setFilters(newFilters);
							setCurrentPage(1);
						}}
						showPriceFilter={filters.mediaType !== 'digital'}
						sortState={sortState}
						onSortChange={handleSortChange}
					/>
				</div>
			</div>
		</div>
	);
};

export default SearchPage;
