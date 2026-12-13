import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
	AlertCircle,
	ArrowDownAZ,
	ArrowDownWideNarrow,
	ArrowUpNarrowWide,
	Clock,
	Flame,
	X,
} from 'lucide-react';
import { EMPTY_SORT_STATE, selectSingleSort } from '../../utils/filterComics';
import type { SortState } from './FilterSidebar';

const SORT_LABELS: Record<NonNullable<SortState[keyof SortState]>, string> = {
	newest: 'Thời gian · Mới nhất',
	oldest: 'Thời gian · Cũ nhất',
	'title-asc': 'Tên truyện · A → Z',
	'title-desc': 'Tên truyện · Z → A',
	'price-asc': 'Giá bán · Thấp → Cao',
	'price-desc': 'Giá bán · Cao → Thấp',
	'views-desc': 'Lượt xem · Cao nhất',
	'views-asc': 'Lượt xem · Thấp nhất',
};

export function getActiveSortValue(sortState: SortState): NonNullable<SortState[keyof SortState]> | null {
	return sortState.time ?? sortState.alpha ?? sortState.value ?? null;
}

export function useSortSelectionWithGuard(
	sortState: SortState,
	onSortChange: (sort: SortState, category?: keyof SortState | 'reset') => void,
) {
	const [isConflictOpen, setIsConflictOpen] = useState(false);
	const activeValue = getActiveSortValue(sortState);
	const activeLabel = activeValue ? SORT_LABELS[activeValue] : '';

	const handleSelectSort = <K extends keyof SortState>(
		category: K,
		value: NonNullable<SortState[K]>,
	) => {
		if (sortState[category] === value) {
			onSortChange({ ...EMPTY_SORT_STATE }, 'reset');
			return;
		}
		if (activeValue !== null) {
			setIsConflictOpen(true);
			return;
		}
		onSortChange(selectSingleSort(sortState, category, value), category);
	};

	const handleClearSort = () => {
		onSortChange({ ...EMPTY_SORT_STATE }, 'reset');
		setIsConflictOpen(false);
	};

	return {
		activeLabel,
		isConflictOpen,
		closeConflictPopup: () => setIsConflictOpen(false),
		handleSelectSort,
		handleClearSort,
	};
}

interface SortConflictPopupProps {
	isOpen: boolean;
	activeLabel: string;
	onClearSort: () => void;
	onClose: () => void;
}

export const SortConflictPopup: React.FC<SortConflictPopupProps> = ({
	isOpen,
	activeLabel,
	onClearSort,
	onClose,
}) => {
	useEffect(() => {
		if (!isOpen) return;
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				onClose();
			}
		};
		document.addEventListener('keydown', handleKeyDown);
		return () => document.removeEventListener('keydown', handleKeyDown);
	}, [isOpen, onClose]);

	if (!isOpen || !activeLabel || typeof document === 'undefined') return null;

	return createPortal(
		<div className="fs-sort-popup-backdrop" onClick={onClose}>
			<div
				className="fs-sort-popup"
				role="alertdialog"
				aria-modal="true"
				aria-labelledby="fs-sort-popup-title"
				aria-describedby="fs-sort-popup-desc"
				onClick={(e) => e.stopPropagation()}
			>
				<div className="fs-sort-popup__header">
					<div className="fs-sort-popup__title-wrap">
						<span className="fs-sort-popup__icon" aria-hidden="true">
							<AlertCircle size={18} />
						</span>
						<h3 id="fs-sort-popup-title">Đang bật sắp xếp</h3>
					</div>
					<button
						type="button"
						className="fs-sort-popup__close"
						onClick={onClose}
						aria-label="Đóng thông báo"
					>
						<X size={16} />
					</button>
				</div>

				<p id="fs-sort-popup-desc" className="fs-sort-popup__desc">
					Bạn đang sắp xếp theo <strong>{activeLabel}</strong>. Vui lòng tắt mục này
					trước khi chọn cách sắp xếp khác.
				</p>

				<div className="fs-sort-popup__actions">
					<button type="button" className="fs-sort-popup__clear" onClick={onClearSort}>
						<X size={14} aria-hidden="true" />
						<span>Tắt mục hiện tại</span>
					</button>
					<button type="button" className="fs-sort-popup__cancel" onClick={onClose}>
						Đóng
					</button>
				</div>
			</div>
		</div>,
		document.body,
	);
};

interface CatalogQuickSortProps {
	sortState: SortState;
	onSortChange: (sort: SortState, category?: keyof SortState | 'reset') => void;
	isDigital?: boolean;
}

export const CatalogQuickSort: React.FC<CatalogQuickSortProps> = ({
	sortState,
	onSortChange,
	isDigital = false,
}) => {
	const {
		activeLabel,
		isConflictOpen,
		closeConflictPopup,
		handleSelectSort,
		handleClearSort,
	} = useSortSelectionWithGuard(sortState, onSortChange);

	return (
		<>
			<div className="cp-quick-sorts" role="group" aria-label="Sắp xếp nhanh">
				<button
					type="button"
					className={`cp-sort-pill ${sortState.time === 'newest' ? 'active' : ''}`}
					onClick={() => handleSelectSort('time', 'newest')}
					aria-pressed={sortState.time === 'newest'}
				>
					<Clock size={14} aria-hidden="true" />
					Mới nhất
				</button>
				{isDigital ? (
					<button
						type="button"
						className={`cp-sort-pill ${sortState.value === 'views-desc' ? 'active' : ''}`}
						onClick={() => handleSelectSort('value', 'views-desc')}
						aria-pressed={sortState.value === 'views-desc'}
					>
						<Flame size={14} aria-hidden="true" />
						Xem nhiều
					</button>
				) : (
					<>
						<button
							type="button"
							className={`cp-sort-pill ${sortState.value === 'price-asc' ? 'active' : ''}`}
							onClick={() => handleSelectSort('value', 'price-asc')}
							aria-pressed={sortState.value === 'price-asc'}
						>
							<ArrowUpNarrowWide size={14} aria-hidden="true" />
							Giá thấp
						</button>
						<button
							type="button"
							className={`cp-sort-pill ${sortState.value === 'price-desc' ? 'active' : ''}`}
							onClick={() => handleSelectSort('value', 'price-desc')}
							aria-pressed={sortState.value === 'price-desc'}
						>
							<ArrowDownWideNarrow size={14} aria-hidden="true" />
							Giá cao
						</button>
					</>
				)}
				<button
					type="button"
					className={`cp-sort-pill ${sortState.alpha === 'title-asc' ? 'active' : ''}`}
					onClick={() => handleSelectSort('alpha', 'title-asc')}
					aria-pressed={sortState.alpha === 'title-asc'}
				>
					<ArrowDownAZ size={14} aria-hidden="true" />A → Z
				</button>
			</div>

			<SortConflictPopup
				isOpen={isConflictOpen}
				activeLabel={activeLabel}
				onClearSort={handleClearSort}
				onClose={closeConflictPopup}
			/>
		</>
	);
};
