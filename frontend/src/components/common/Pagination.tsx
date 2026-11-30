import React from 'react';
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';
import '../../assets/styles/Pagination.css';

interface PaginationProps {
	currentPage: number;
	totalPages: number;
	onPageChange: (page: number) => void;
	compact?: boolean;
}

const Pagination: React.FC<PaginationProps> = ({
	currentPage,
	totalPages,
	onPageChange,
	compact = false,
}) => {
	if (totalPages <= 1) return null;

	const getPageNumbers = () => {
		const pages: Array<number | 'ellipsis-start' | 'ellipsis-end'> = [];
		const maxPagesToShow = compact ? 3 : 5;
		const halfMaxPages = Math.floor(maxPagesToShow / 2);

		let startPage = Math.max(1, currentPage - halfMaxPages);
		let endPage = Math.min(totalPages, currentPage + halfMaxPages);

		if (currentPage - halfMaxPages < 1) {
			endPage = Math.min(totalPages, maxPagesToShow);
		}

		if (currentPage + halfMaxPages > totalPages) {
			startPage = Math.max(1, totalPages - maxPagesToShow + 1);
		}

		if (startPage > 1) {
			pages.push(1);
			if (startPage > 2) {
				pages.push('ellipsis-start');
			}
		}

		for (let i = startPage; i <= endPage; i++) {
			pages.push(i);
		}

		if (endPage < totalPages) {
			if (endPage < totalPages - 1) {
				pages.push('ellipsis-end');
			}
			pages.push(totalPages);
		}

		return pages;
	};

	const pageNumbers = getPageNumbers();

	return (
		<nav
			className={`pagination-container ${compact ? 'pagination-compact' : ''}`}
			aria-label="Phân trang"
		>
			<button
				type="button"
				onClick={() => onPageChange(currentPage - 1)}
				disabled={currentPage <= 1}
				className="pagination-button arrow"
				aria-label="Trang trước"
				title="Trang trước"
			>
				<ChevronLeft size={18} strokeWidth={2.2} />
			</button>

			<div className="pagination-numbers">
				{pageNumbers.map((page) =>
					typeof page === 'number' ? (
						<button
							type="button"
							key={page}
							onClick={() => onPageChange(page)}
							className={`pagination-button number ${currentPage === page ? 'active' : ''}`}
							aria-label={`Trang ${page}`}
							aria-current={currentPage === page ? 'page' : undefined}
						>
							{page}
						</button>
					) : (
						<span key={page} className="pagination-ellipsis" aria-hidden="true">
							<MoreHorizontal size={16} />
						</span>
					),
				)}
			</div>

			<button
				type="button"
				onClick={() => onPageChange(currentPage + 1)}
				disabled={currentPage >= totalPages}
				className="pagination-button arrow"
				aria-label="Trang sau"
				title="Trang sau"
			>
				<ChevronRight size={18} strokeWidth={2.2} />
			</button>
		</nav>
	);
};

export default Pagination;
