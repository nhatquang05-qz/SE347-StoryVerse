export const calculateReadingProgress = (lastReadPage: number, totalPages: number): number => {
	const safeTotal = Math.max(1, Math.floor(totalPages || 1));
	const safePage = Math.min(safeTotal, Math.max(1, Math.floor(lastReadPage || 1)));
	return Math.round((safePage / safeTotal) * 100);
};

export const buildReaderResumeUrl = (
	comicId: number,
	chapterNumber: number | string,
	pageNumber?: number,
): string => {
	const base = `/read/${comicId}/${chapterNumber}`;
	if (pageNumber && pageNumber > 1) {
		return `${base}?page=${Math.floor(pageNumber)}`;
	}
	return base;
};

export const formatRelativeReadTime = (isoDate: string, nowMs: number = Date.now()): string => {
	const timestamp = new Date(isoDate).getTime();
	if (Number.isNaN(timestamp)) return '';

	const diffSeconds = Math.max(0, Math.floor((nowMs - timestamp) / 1000));
	if (diffSeconds < 60) return 'Vừa xong';

	const diffMinutes = Math.floor(diffSeconds / 60);
	if (diffMinutes < 60) return `${diffMinutes} phút trước`;

	const diffHours = Math.floor(diffMinutes / 60);
	if (diffHours < 24) return `${diffHours} giờ trước`;

	const diffDays = Math.floor(diffHours / 24);
	if (diffDays < 30) return `${diffDays} ngày trước`;

	return new Date(timestamp).toLocaleDateString('vi-VN');
};
