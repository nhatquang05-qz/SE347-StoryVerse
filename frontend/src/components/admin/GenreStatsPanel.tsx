import React, { useMemo, useState } from 'react';
import { Tags, ChevronDown, ChevronUp, X } from 'lucide-react';
import type { ComicSummary, Genre } from '../../types/comicTypes';
import '../../assets/styles/GenreStatsPanel.css';

export type GenreStatsScope = 'all' | 'digital' | 'physical';

interface GenreStatsPanelProps {
	comics: ComicSummary[];
	allGenres: Genre[];
	defaultScope?: GenreStatsScope;
	selectedGenreId?: number | null;
	onSelectGenre?: (genreId: number | null) => void;
}

interface GenreStatItem {
	id: number;
	name: string;
	count: number;
	digitalCount: number;
	physicalCount: number;
}

const formatNumber = (value: number) => Number(value || 0).toLocaleString('vi-VN');

const GenreStatsPanel: React.FC<GenreStatsPanelProps> = ({
	comics,
	allGenres,
	defaultScope = 'all',
	selectedGenreId = null,
	onSelectGenre,
}) => {
	const [isOpen, setIsOpen] = useState(false);
	const [scope, setScope] = useState<GenreStatsScope>(defaultScope);
	const [hideEmpty, setHideEmpty] = useState(false);

	const { items, maxCount, activeGenresCount, scopedComicsCount } = useMemo(() => {
		const map = new Map<number, GenreStatItem>();

		for (const genre of allGenres) {
			map.set(genre.id, {
				id: genre.id,
				name: genre.name,
				count: 0,
				digitalCount: 0,
				physicalCount: 0,
			});
		}

		let scopedTotal = 0;

		for (const comic of comics) {
			const isDigital = Boolean(comic.isDigital);
			if (
				scope === 'all' ||
				(scope === 'digital' && isDigital) ||
				(scope === 'physical' && !isDigital)
			) {
				scopedTotal += 1;
			}

			const comicGenres = Array.isArray(comic.genres) ? comic.genres : [];
			for (const g of comicGenres) {
				if (!g || g.id == null) continue;
				const existing = map.get(g.id) || {
					id: g.id,
					name: g.name,
					count: 0,
					digitalCount: 0,
					physicalCount: 0,
				};
				if (isDigital) existing.digitalCount += 1;
				else existing.physicalCount += 1;
				existing.count =
					scope === 'digital'
						? existing.digitalCount
						: scope === 'physical'
							? existing.physicalCount
							: existing.digitalCount + existing.physicalCount;
				map.set(g.id, existing);
			}
		}

		const list = Array.from(map.values()).map((item) => ({
			...item,
			count:
				scope === 'digital'
					? item.digitalCount
					: scope === 'physical'
						? item.physicalCount
						: item.digitalCount + item.physicalCount,
		}));

		list.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'vi'));

		const nonEmptyCount = list.filter((item) => item.count > 0).length;
		const filteredList = hideEmpty ? list.filter((item) => item.count > 0) : list;
		const highest = list.reduce((max, item) => Math.max(max, item.count), 0);

		return {
			items: filteredList,
			maxCount: highest,
			activeGenresCount: nonEmptyCount,
			scopedComicsCount: scopedTotal,
		};
	}, [comics, allGenres, scope, hideEmpty]);

	const selectedGenre = useMemo(
		() => allGenres.find((g) => g.id === selectedGenreId) || null,
		[allGenres, selectedGenreId],
	);

	return (
		<section className="gsp-wrapper" aria-label="Thống kê thể loại">
			<div className="gsp-bar">
				<button
					type="button"
					className="gsp-toggle"
					onClick={() => setIsOpen((prev) => !prev)}
					aria-expanded={isOpen}
				>
					<span className="gsp-toggle-left">
						<span className="gsp-icon-badge">
							<Tags size={15} />
						</span>
						<span className="gsp-toggle-text">
							<strong>Thống kê thể loại trên web</strong>
							<small>
								{formatNumber(activeGenresCount)}/{formatNumber(allGenres.length)}{' '}
								thể loại đang có truyện · {formatNumber(scopedComicsCount)} đầu truyện
							</small>
						</span>
					</span>
					<span className="gsp-toggle-right">
						<span>{isOpen ? 'Thu gọn' : 'Xem chi tiết'}</span>
						{isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
					</span>
				</button>

				{selectedGenre && onSelectGenre && (
					<button
						type="button"
						className="gsp-active-chip"
						onClick={() => onSelectGenre(null)}
						title="Bỏ lọc theo thể loại này"
					>
						<span>Đang lọc: {selectedGenre.name}</span>
						<X size={13} />
					</button>
				)}
			</div>

			{isOpen && (
				<div className="gsp-body">
					<div className="gsp-controls">
						<div className="gsp-scope-pills" role="group" aria-label="Phạm vi thống kê">
							{(
								[
									{ key: 'all', label: 'Toàn web' },
									{ key: 'digital', label: 'Truyện online' },
									{ key: 'physical', label: 'Truyện giấy' },
								] as const
							).map((tab) => (
								<button
									key={tab.key}
									type="button"
									className={`gsp-pill ${scope === tab.key ? 'is-active' : ''}`}
									onClick={() => setScope(tab.key)}
								>
									{tab.label}
								</button>
							))}
						</div>

						<label className="gsp-checkbox">
							<input
								type="checkbox"
								checked={hideEmpty}
								onChange={(e) => setHideEmpty(e.target.checked)}
							/>
							<span>Ẩn thể loại chưa có truyện (0)</span>
						</label>
					</div>

					{items.length === 0 ? (
						<div className="gsp-empty">Chưa có dữ liệu thể loại.</div>
					) : (
						<div className="gsp-grid">
							{items.map((genre) => {
								const percent =
									maxCount > 0 ? Math.round((genre.count / maxCount) * 100) : 0;
								const isSelected = selectedGenreId === genre.id;
								const isClickable = Boolean(onSelectGenre);

								return (
									<button
										key={genre.id}
										type="button"
										className={`gsp-item ${isSelected ? 'is-selected' : ''} ${genre.count === 0 ? 'is-empty' : ''} ${isClickable ? 'is-clickable' : ''}`}
										onClick={() => {
											if (!onSelectGenre) return;
											onSelectGenre(isSelected ? null : genre.id);
										}}
										disabled={!isClickable}
										title={
											scope === 'all'
												? `${genre.name}: ${genre.digitalCount} online, ${genre.physicalCount} truyện giấy`
												: `${genre.name}: ${genre.count} truyện`
										}
									>
										<div className="gsp-item-top">
											<span className="gsp-item-name">{genre.name}</span>
											<strong className="gsp-item-count">
												{formatNumber(genre.count)}
											</strong>
										</div>
										<div className="gsp-progress">
											<div
												className="gsp-progress-fill"
												style={{ width: `${percent}%` }}
											/>
										</div>
										{scope === 'all' && (
											<div className="gsp-item-breakdown">
												<span>Online: {genre.digitalCount}</span>
												<span>Giấy: {genre.physicalCount}</span>
											</div>
										)}
									</button>
								);
							})}
						</div>
					)}
				</div>
			)}
		</section>
	);
};

export default GenreStatsPanel;
