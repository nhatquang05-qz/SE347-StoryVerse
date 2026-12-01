export type LibraryUnlockStatus = 'full' | 'partial' | 'unlocked';
export type LibrarySortOption = 'recent' | 'most-unlocked' | 'title';
export type NormalizedComicStatus = 'Ongoing' | 'Completed' | 'Dropped';

export interface UnlockedChapterRaw {
	id?: number;
	chapterId?: number;
	comicId: number;
	title?: string | null;
	coverImageUrl?: string | null;
	author?: string | null;
	comicStatus?: string | null;
	viewCount?: number | string | null;
	averageRating?: number | string | null;
	totalChapters?: number | string | null;
	totalPaidChapters?: number | string | null;
	totalFreeChapters?: number | string | null;
	latestChapterNumber?: number | string | null;
	chapterNumber: number | string;
	chapterTitle?: string | null;
	unlockedAt: string;
	price?: number | string | null;
}

export interface LibraryComic {
	comicId: number;
	title: string;
	coverImageUrl: string;
	author: string;
	comicStatus: NormalizedComicStatus;
	viewCount: number;
	averageRating: number;
	unlockedChaptersCount: number;
	unlockedPaidChaptersCount: number;
	unlockedChapterNumbers: number[];
	firstUnlockedChapter: number;
	latestUnlockedChapter: number;
	totalChapters: number;
	totalPaidChapters: number;
	totalFreeChapters: number;
	latestChapterNumber: number;
	remainingPaidChapters: number;
	unlockStatus: LibraryUnlockStatus;
	unlockProgressPercent: number;
	totalCoinsSpent: number;
	lastUnlockedAt: string;
}

export interface BookmarkUnlockSummary {
	hasUnlocked: boolean;
	unlockStatus: LibraryUnlockStatus | 'none';
	unlockedChaptersCount: number;
	totalPaidChapters: number;
	totalChapters: number;
	latestUnlockedChapter: number;
	remainingPaidChapters: number;
	badgeLabel: string;
}

const toSafeNumber = (value: number | string | null | undefined, fallback = 0): number => {
	if (typeof value === 'number') {
		return Number.isFinite(value) ? value : fallback;
	}
	if (typeof value === 'string' && value.trim() !== '') {
		const parsed = Number(value);
		return Number.isFinite(parsed) ? parsed : fallback;
	}
	return fallback;
};

export const normalizeComicStatus = (status: string | null | undefined): NormalizedComicStatus => {
	const normalized = (status || '').trim().toLowerCase();
	if (normalized === 'completed' || normalized === 'full') return 'Completed';
	if (normalized === 'dropped') return 'Dropped';
	return 'Ongoing';
};

export const formatComicStatusLabel = (status: string | null | undefined): string => {
	const normalized = normalizeComicStatus(status);
	if (normalized === 'Completed') return 'Hoàn thành';
	if (normalized === 'Dropped') return 'Tạm dừng';
	return 'Đang ra';
};

export const resolveLibraryImageUrl = (
	url: string | undefined | null,
	domainUrl: string,
): string | undefined => {
	if (!url || typeof url !== 'string' || url.trim() === '') {
		return undefined;
	}
	const trimmed = url.trim();
	if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
		return trimmed;
	}
	const cleanUrl = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
	const cleanDomain = domainUrl.replace(/\/+$/, '');
	return `${cleanDomain}${cleanUrl}`;
};

export const groupUnlockedChaptersByComic = (rawChapters: UnlockedChapterRaw[]): LibraryComic[] => {
	if (!Array.isArray(rawChapters) || rawChapters.length === 0) {
		return [];
	}

	interface InternalAccumulator {
		comicId: number;
		title: string;
		coverImageUrl: string;
		author: string;
		comicStatus: NormalizedComicStatus;
		viewCount: number;
		averageRating: number;
		totalChapters: number;
		totalPaidChapters: number;
		totalFreeChapters: number;
		latestChapterNumber: number;
		seenChapterKeys: Set<string>;
		unlockedChapterNumbers: number[];
		unlockedPaidChaptersCount: number;
		totalCoinsSpent: number;
		lastUnlockedAt: string;
	}

	const groupedMap = new Map<number, InternalAccumulator>();

	rawChapters.forEach((chap) => {
		const comicId = toSafeNumber(chap.comicId, 0);
		if (comicId <= 0) return;

		const chapterNumber = toSafeNumber(chap.chapterNumber, 0);
		const price = Math.max(0, toSafeNumber(chap.price, 0));
		const chapterKey =
			chap.chapterId !== undefined && chap.chapterId !== null
				? `id:${chap.chapterId}`
				: `num:${chapterNumber}`;

		let entry = groupedMap.get(comicId);
		if (!entry) {
			entry = {
				comicId,
				title: chap.title?.trim() || `Truyện #${comicId}`,
				coverImageUrl: chap.coverImageUrl?.trim() || '',
				author: chap.author?.trim() || 'Đang cập nhật',
				comicStatus: normalizeComicStatus(chap.comicStatus),
				viewCount: Math.max(0, Math.floor(toSafeNumber(chap.viewCount, 0))),
				averageRating: Math.max(0, Math.min(5, toSafeNumber(chap.averageRating, 0))),
				totalChapters: Math.max(0, Math.floor(toSafeNumber(chap.totalChapters, 0))),
				totalPaidChapters: Math.max(0, Math.floor(toSafeNumber(chap.totalPaidChapters, 0))),
				totalFreeChapters: Math.max(0, Math.floor(toSafeNumber(chap.totalFreeChapters, 0))),
				latestChapterNumber: Math.max(0, toSafeNumber(chap.latestChapterNumber, 0)),
				seenChapterKeys: new Set<string>(),
				unlockedChapterNumbers: [],
				unlockedPaidChaptersCount: 0,
				totalCoinsSpent: 0,
				lastUnlockedAt: chap.unlockedAt || '',
			};
			groupedMap.set(comicId, entry);
		}

		if (entry.seenChapterKeys.has(chapterKey)) {
			return;
		}
		entry.seenChapterKeys.add(chapterKey);
		entry.unlockedChapterNumbers.push(chapterNumber);
		if (price > 0) {
			entry.unlockedPaidChaptersCount += 1;
			entry.totalCoinsSpent += price;
		}

		const currentTime = new Date(chap.unlockedAt).getTime();
		const previousTime = new Date(entry.lastUnlockedAt).getTime();
		if (
			Number.isFinite(currentTime) &&
			(!Number.isFinite(previousTime) || currentTime > previousTime)
		) {
			entry.lastUnlockedAt = chap.unlockedAt;
		}
	});

	return Array.from(groupedMap.values())
		.map((entry): LibraryComic => {
			const sortedNumbers = [...entry.unlockedChapterNumbers].sort((a, b) => a - b);
			const unlockedChaptersCount = sortedNumbers.length;
			const firstUnlockedChapter = sortedNumbers[0] ?? 0;
			const latestUnlockedChapter = sortedNumbers[sortedNumbers.length - 1] ?? 0;

			const effectivePaidUnlocked =
				entry.unlockedPaidChaptersCount > 0
					? entry.unlockedPaidChaptersCount
					: unlockedChaptersCount;

			let unlockStatus: LibraryUnlockStatus = 'unlocked';
			let unlockProgressPercent = 100;
			let remainingPaidChapters = 0;

			if (entry.totalPaidChapters > 0) {
				remainingPaidChapters = Math.max(0, entry.totalPaidChapters - effectivePaidUnlocked);
				if (remainingPaidChapters === 0) {
					unlockStatus = 'full';
					unlockProgressPercent = 100;
				} else {
					unlockStatus = 'partial';
					unlockProgressPercent = Math.min(
						99,
						Math.max(
							1,
							Math.round((effectivePaidUnlocked / entry.totalPaidChapters) * 100),
						),
					);
				}
			} else if (entry.totalChapters > 0) {
				const remaining = Math.max(0, entry.totalChapters - unlockedChaptersCount);
				remainingPaidChapters = remaining;
				if (remaining === 0) {
					unlockStatus = 'full';
					unlockProgressPercent = 100;
				} else {
					unlockStatus = 'partial';
					unlockProgressPercent = Math.min(
						99,
						Math.max(1, Math.round((unlockedChaptersCount / entry.totalChapters) * 100)),
					);
				}
			}

			return {
				comicId: entry.comicId,
				title: entry.title,
				coverImageUrl: entry.coverImageUrl,
				author: entry.author,
				comicStatus: entry.comicStatus,
				viewCount: entry.viewCount,
				averageRating: entry.averageRating,
				unlockedChaptersCount,
				unlockedPaidChaptersCount: entry.unlockedPaidChaptersCount,
				unlockedChapterNumbers: sortedNumbers,
				firstUnlockedChapter,
				latestUnlockedChapter,
				totalChapters: entry.totalChapters,
				totalPaidChapters: entry.totalPaidChapters,
				totalFreeChapters: entry.totalFreeChapters,
				latestChapterNumber: Math.max(entry.latestChapterNumber, latestUnlockedChapter),
				remainingPaidChapters,
				unlockStatus,
				unlockProgressPercent,
				totalCoinsSpent: entry.totalCoinsSpent,
				lastUnlockedAt: entry.lastUnlockedAt,
			};
		})
		.sort((a, b) => {
			const timeA = new Date(a.lastUnlockedAt).getTime();
			const timeB = new Date(b.lastUnlockedAt).getTime();
			return (Number.isFinite(timeB) ? timeB : 0) - (Number.isFinite(timeA) ? timeA : 0);
		});
};

export const sortLibraryComics = (
	comics: LibraryComic[],
	sortBy: LibrarySortOption,
): LibraryComic[] => {
	const copy = [...comics];
	if (sortBy === 'most-unlocked') {
		return copy.sort((a, b) => {
			if (b.unlockedChaptersCount !== a.unlockedChaptersCount) {
				return b.unlockedChaptersCount - a.unlockedChaptersCount;
			}
			return b.latestUnlockedChapter - a.latestUnlockedChapter;
		});
	}
	if (sortBy === 'title') {
		return copy.sort((a, b) => a.title.localeCompare(b.title, 'vi'));
	}
	return copy.sort((a, b) => {
		const timeA = new Date(a.lastUnlockedAt).getTime();
		const timeB = new Date(b.lastUnlockedAt).getTime();
		return (Number.isFinite(timeB) ? timeB : 0) - (Number.isFinite(timeA) ? timeA : 0);
	});
};

export const getBookmarkUnlockSummary = (
	comicId: number,
	libraryByComicId: Map<number, LibraryComic>,
): BookmarkUnlockSummary => {
	const entry = libraryByComicId.get(comicId);
	if (!entry) {
		return {
			hasUnlocked: false,
			unlockStatus: 'none',
			unlockedChaptersCount: 0,
			totalPaidChapters: 0,
			totalChapters: 0,
			latestUnlockedChapter: 0,
			remainingPaidChapters: 0,
			badgeLabel: 'Chưa mở chương trả phí',
		};
	}

	let badgeLabel = `Đã mở ${entry.unlockedChaptersCount} chương · tới Ch. ${entry.latestUnlockedChapter}`;
	if (entry.unlockStatus === 'full') {
		badgeLabel = `Đã mở trọn bộ (${entry.unlockedChaptersCount} chương)`;
	} else if (entry.totalPaidChapters > 0) {
		badgeLabel = `Đã mở ${entry.unlockedChaptersCount}/${entry.totalPaidChapters} chương · tới Ch. ${entry.latestUnlockedChapter}`;
	} else if (entry.totalChapters > 0) {
		badgeLabel = `Đã mở ${entry.unlockedChaptersCount}/${entry.totalChapters} chương · tới Ch. ${entry.latestUnlockedChapter}`;
	}

	return {
		hasUnlocked: true,
		unlockStatus: entry.unlockStatus,
		unlockedChaptersCount: entry.unlockedChaptersCount,
		totalPaidChapters: entry.totalPaidChapters,
		totalChapters: entry.totalChapters,
		latestUnlockedChapter: entry.latestUnlockedChapter,
		remainingPaidChapters: entry.remainingPaidChapters,
		badgeLabel,
	};
};
