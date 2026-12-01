import React, { useMemo, useState } from 'react';
import {
	Plus,
	Search,
	BookOpen,
	Pencil,
	Trash2,
	Eye,
	Star,
	LayoutList,
	LayoutGrid,
	RefreshCw,
	X,
} from 'lucide-react';
import type { ComicSummary, Genre } from '../../types/comicTypes';
import GenreStatsPanel from './GenreStatsPanel';
import '../../assets/styles/DigitalComicManagement.css';

export type DigitalSortOrder = 'newest' | 'oldest' | 'title-az' | 'title-za' | 'most-viewed';

interface DigitalComicManagementProps {
	comics: ComicSummary[];
	allComics?: ComicSummary[];
	allGenres?: Genre[];
	onAddComic: () => void;
	onEdit: (comic: ComicSummary) => void;
	onDelete: (comic: ComicSummary) => void;
	onManageChapters: (comic: ComicSummary) => void;
	onRefresh?: () => void;
}

const STATUS_META: Record<ComicSummary['status'], { label: string; className: string }> = {
	Ongoing: { label: 'Đang phát hành', className: 'dcm-badge dcm-badge--info' },
	Completed: { label: 'Hoàn thành', className: 'dcm-badge dcm-badge--ok' },
	Dropped: { label: 'Tạm ngưng', className: 'dcm-badge dcm-badge--danger' },
};

const formatNumber = (value: number) => Number(value || 0).toLocaleString('vi-VN');

const getComicViews = (comic: ComicSummary) => Number(comic.viewCount ?? comic.views ?? 0);

const formatDate = (isoDate?: string) => {
	if (!isoDate) return '—';
	const d = new Date(isoDate);
	if (Number.isNaN(d.getTime())) return '—';
	return d.toLocaleDateString('vi-VN');
};

const DigitalComicManagement: React.FC<DigitalComicManagementProps> = ({
	comics,
	allComics,
	allGenres = [],
	onAddComic,
	onEdit,
	onDelete,
	onManageChapters,
	onRefresh,
}) => {
	const [searchTerm, setSearchTerm] = useState('');
	const [statusFilter, setStatusFilter] = useState<'all' | ComicSummary['status']>('all');
	const [selectedGenreId, setSelectedGenreId] = useState<number | null>(null);
	const [sortOrder, setSortOrder] = useState<DigitalSortOrder>('newest');
	const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

	const stats = useMemo(() => {
		let ongoing = 0;
		let completed = 0;
		let dropped = 0;
		let totalViews = 0;

		for (const comic of comics) {
			if (comic.status === 'Ongoing') ongoing += 1;
			else if (comic.status === 'Completed') completed += 1;
			else if (comic.status === 'Dropped') dropped += 1;
			totalViews += getComicViews(comic);
		}

		return {
			total: comics.length,
			ongoing,
			completed,
			dropped,
			totalViews,
		};
	}, [comics]);

	const filteredComics = useMemo(() => {
		const keyword = searchTerm.trim().toLowerCase();
		const list = comics.filter((comic) => {
			if (statusFilter !== 'all' && comic.status !== statusFilter) return false;
			if (
				selectedGenreId !== null &&
				!(comic.genres || []).some((genre) => genre.id === selectedGenreId)
			) {
				return false;
			}
			if (!keyword) return true;
			const titleMatch = comic.title.toLowerCase().includes(keyword);
			const authorMatch = (comic.author || '').toLowerCase().includes(keyword);
			const idMatch = String(comic.id).includes(keyword);
			return titleMatch || authorMatch || idMatch;
		});

		const sorted = [...list];
		switch (sortOrder) {
			case 'newest':
				sorted.sort((a, b) => b.id - a.id);
				break;
			case 'oldest':
				sorted.sort((a, b) => a.id - b.id);
				break;
			case 'title-az':
				sorted.sort((a, b) => a.title.localeCompare(b.title, 'vi'));
				break;
			case 'title-za':
				sorted.sort((a, b) => b.title.localeCompare(a.title, 'vi'));
				break;
			case 'most-viewed':
				sorted.sort((a, b) => getComicViews(b) - getComicViews(a));
				break;
		}
		return sorted;
	}, [comics, searchTerm, statusFilter, selectedGenreId, sortOrder]);

	const hasActiveFilters =
		searchTerm.trim().length > 0 || statusFilter !== 'all' || selectedGenreId !== null;

	const resetFilters = () => {
		setSearchTerm('');
		setStatusFilter('all');
		setSelectedGenreId(null);
	};

	return (
		<div className="dcm-page">
			<div className="dcm-header">
				<div>
					<h2 className="dcm-title">Quản lý Truyện online</h2>
					<p className="dcm-subtitle">
						Quản lý đầu truyện đọc trực tuyến, danh sách chương, lượt xem và trạng thái
						phát hành.
					</p>
				</div>
				<div className="dcm-header-actions">
					{onRefresh && (
						<button
							type="button"
							className="dcm-btn dcm-btn--ghost"
							onClick={onRefresh}
							title="Tải lại danh sách truyện"
						>
							<RefreshCw size={15} />
							<span>Làm mới</span>
						</button>
					)}
					<button
						type="button"
						className="dcm-btn dcm-btn--primary"
						onClick={onAddComic}
					>
						<Plus size={16} />
						<span>Thêm mới</span>
					</button>
				</div>
			</div>

			<section className="dcm-kpi-grid" aria-label="Tổng quan truyện online">
				<div className="dcm-kpi-card">
					<span className="dcm-kpi-label">Tổng đầu truyện</span>
					<strong className="dcm-kpi-value">
						{formatNumber(stats.total)} <small>truyện</small>
					</strong>
					<span className="dcm-kpi-meta">Đang hiển thị: {formatNumber(filteredComics.length)}</span>
				</div>
				<div className="dcm-kpi-card dcm-kpi-card--info">
					<span className="dcm-kpi-label">Đang phát hành</span>
					<strong className="dcm-kpi-value">
						{formatNumber(stats.ongoing)} <small>truyện</small>
					</strong>
					<span className="dcm-kpi-meta">Cập nhật chương định kỳ</span>
				</div>
				<div className="dcm-kpi-card dcm-kpi-card--ok">
					<span className="dcm-kpi-label">Đã hoàn thành</span>
					<strong className="dcm-kpi-value">
						{formatNumber(stats.completed)} <small>truyện</small>
					</strong>
					<span className="dcm-kpi-meta">
						{stats.dropped > 0
							? `${formatNumber(stats.dropped)} truyện tạm ngưng`
							: 'Không có truyện tạm ngưng'}
					</span>
				</div>
				<div className="dcm-kpi-card">
					<span className="dcm-kpi-label">Tổng lượt xem</span>
					<strong className="dcm-kpi-value">{formatNumber(stats.totalViews)}</strong>
					<span className="dcm-kpi-meta">Tích lũy toàn bộ truyện online</span>
				</div>
			</section>

			{allGenres.length > 0 && (
				<GenreStatsPanel
					comics={allComics || comics}
					allGenres={allGenres}
					defaultScope="digital"
					selectedGenreId={selectedGenreId}
					onSelectGenre={setSelectedGenreId}
				/>
			)}

			<div className="dcm-panel">
				<div className="dcm-toolbar">
					<div className="dcm-search">
						<Search size={16} />
						<input
							type="text"
							placeholder="Tìm theo tên truyện, tác giả hoặc ID..."
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
						/>
						{searchTerm && (
							<button
								type="button"
								className="dcm-search-clear"
								onClick={() => setSearchTerm('')}
								aria-label="Xóa từ khóa tìm kiếm"
							>
								<X size={14} />
							</button>
						)}
					</div>

					<div className="dcm-toolbar-right">
						<div className="dcm-filter-pills" role="group" aria-label="Lọc trạng thái">
							{(
								[
									{ key: 'all', label: 'Tất cả' },
									{ key: 'Ongoing', label: 'Đang phát hành' },
									{ key: 'Completed', label: 'Hoàn thành' },
									{ key: 'Dropped', label: 'Tạm ngưng' },
								] as const
							).map((pill) => (
								<button
									key={pill.key}
									type="button"
									className={`dcm-pill ${statusFilter === pill.key ? 'is-active' : ''}`}
									onClick={() => setStatusFilter(pill.key)}
								>
									{pill.label}
								</button>
							))}
						</div>

						<select
							className="dcm-sort-select"
							value={sortOrder}
							onChange={(e) => setSortOrder(e.target.value as DigitalSortOrder)}
							aria-label="Sắp xếp danh sách truyện"
						>
							<option value="newest">Mới nhất</option>
							<option value="oldest">Cũ nhất</option>
							<option value="most-viewed">Lượt xem cao nhất</option>
							<option value="title-az">Tên A-Z</option>
							<option value="title-za">Tên Z-A</option>
						</select>

						<div className="dcm-view-toggle" role="group" aria-label="Chế độ hiển thị">
							<button
								type="button"
								className={`dcm-view-btn ${viewMode === 'table' ? 'is-active' : ''}`}
								onClick={() => setViewMode('table')}
								title="Xem dạng bảng"
								aria-label="Xem dạng bảng"
							>
								<LayoutList size={15} />
							</button>
							<button
								type="button"
								className={`dcm-view-btn ${viewMode === 'grid' ? 'is-active' : ''}`}
								onClick={() => setViewMode('grid')}
								title="Xem dạng thẻ"
								aria-label="Xem dạng thẻ"
							>
								<LayoutGrid size={15} />
							</button>
						</div>
					</div>
				</div>

				{filteredComics.length === 0 ? (
					<div className="dcm-empty">
						<p>Không tìm thấy truyện online nào phù hợp.</p>
						{hasActiveFilters && (
							<button
								type="button"
								className="dcm-btn dcm-btn--ghost"
								onClick={resetFilters}
							>
								Xóa bộ lọc
							</button>
						)}
					</div>
				) : viewMode === 'table' ? (
					<div className="dcm-table-wrap">
						<table className="dcm-table">
							<thead>
								<tr>
									<th>Truyện online</th>
									<th>Thể loại</th>
									<th>Trạng thái</th>
									<th className="dcm-num">Lượt xem</th>
									<th className="dcm-num">Đánh giá</th>
									<th>Cập nhật</th>
									<th className="dcm-actions-col">Thao tác</th>
								</tr>
							</thead>
							<tbody>
								{filteredComics.map((comic) => {
									const statusInfo = STATUS_META[comic.status] || {
										label: comic.status,
										className: 'dcm-badge',
									};
									const genres = comic.genres || [];
									const visibleGenres = genres.slice(0, 2);
									const extraGenresCount = Math.max(0, genres.length - 2);

									return (
										<tr key={comic.id}>
											<td>
												<div className="dcm-comic-cell">
													<img
														src={comic.coverImageUrl}
														alt={comic.title}
														className="dcm-thumb"
														loading="lazy"
													/>
													<div className="dcm-comic-text">
														<strong className="dcm-comic-title">
															{comic.title}
														</strong>
														<span className="dcm-comic-meta">
															#{comic.id} ·{' '}
															{comic.author || 'Chưa rõ tác giả'}
														</span>
													</div>
												</div>
											</td>
											<td>
												<div className="dcm-genre-list">
													{visibleGenres.length > 0 ? (
														<>
															{visibleGenres.map((genre) => (
																<span
																	key={genre.id}
																	className="dcm-genre-tag"
																>
																	{genre.name}
																</span>
															))}
															{extraGenresCount > 0 && (
																<span className="dcm-genre-tag dcm-genre-tag--more">
																	+{extraGenresCount}
																</span>
															)}
														</>
													) : (
														<span className="dcm-muted">—</span>
													)}
												</div>
											</td>
											<td>
												<span className={statusInfo.className}>
													{statusInfo.label}
												</span>
											</td>
											<td className="dcm-num">
												<span className="dcm-metric">
													<Eye size={13} />
													{formatNumber(getComicViews(comic))}
												</span>
											</td>
											<td className="dcm-num">
												<span className="dcm-metric">
													<Star size={13} className="dcm-star" />
													{Number(comic.averageRating || 0).toFixed(1)}
												</span>
												<span className="dcm-sub-cell">
													({formatNumber(comic.totalReviews)} đánh giá)
												</span>
											</td>
											<td className="dcm-date">{formatDate(comic.updatedAt)}</td>
											<td className="dcm-actions-col">
												<div className="dcm-row-actions">
													<button
														type="button"
														className="dcm-btn-sm dcm-btn-sm--chapters"
														onClick={() => onManageChapters(comic)}
													>
														<BookOpen size={14} /> Chương
													</button>
													<button
														type="button"
														className="dcm-btn-sm dcm-btn-sm--edit"
														onClick={() => onEdit(comic)}
													>
														<Pencil size={14} /> Sửa
													</button>
													<button
														type="button"
														className="dcm-btn-sm dcm-btn-sm--danger"
														onClick={() => onDelete(comic)}
														title={`Xóa "${comic.title}"`}
														aria-label={`Xóa ${comic.title}`}
													>
														<Trash2 size={14} />
													</button>
												</div>
											</td>
										</tr>
									);
								})}
							</tbody>
						</table>
					</div>
				) : (
					<div className="dcm-grid">
						{filteredComics.map((comic) => {
							const statusInfo = STATUS_META[comic.status] || {
								label: comic.status,
								className: 'dcm-badge',
							};
							return (
								<article key={comic.id} className="dcm-card">
									<div className="dcm-card-body">
										<img
											src={comic.coverImageUrl}
											alt={comic.title}
											className="dcm-card-cover"
											loading="lazy"
										/>
										<div className="dcm-card-info">
											<div className="dcm-card-top">
												<span className="dcm-card-id">#{comic.id}</span>
												<span className={statusInfo.className}>
													{statusInfo.label}
												</span>
											</div>
											<h4 className="dcm-card-title" title={comic.title}>
												{comic.title}
											</h4>
											<p className="dcm-card-author">
												{comic.author || 'Chưa rõ tác giả'}
											</p>
											<div className="dcm-card-metrics">
												<span>
													<Eye size={13} /> {formatNumber(getComicViews(comic))}
												</span>
												<span>
													<Star size={13} className="dcm-star" />{' '}
													{Number(comic.averageRating || 0).toFixed(1)}
												</span>
											</div>
										</div>
									</div>
									<div className="dcm-card-actions">
										<button
											type="button"
											className="dcm-btn-sm dcm-btn-sm--chapters"
											onClick={() => onManageChapters(comic)}
										>
											<BookOpen size={14} /> Chương
										</button>
										<button
											type="button"
											className="dcm-btn-sm dcm-btn-sm--edit"
											onClick={() => onEdit(comic)}
										>
											<Pencil size={14} /> Sửa
										</button>
										<button
											type="button"
											className="dcm-btn-sm dcm-btn-sm--danger"
											onClick={() => onDelete(comic)}
											title={`Xóa "${comic.title}"`}
											aria-label={`Xóa ${comic.title}`}
										>
											<Trash2 size={14} />
										</button>
									</div>
								</article>
							);
						})}
					</div>
				)}

				<div className="dcm-footer">
					<span>
						Hiển thị <strong>{formatNumber(filteredComics.length)}</strong> /{' '}
						{formatNumber(comics.length)} truyện online
					</span>
				</div>
			</div>
		</div>
	);
};

export default DigitalComicManagement;
