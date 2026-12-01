const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
const TOKEN_STORAGE_KEY = 'storyverse_token';

export interface ReadingNote {
	id: number;
	userId: number;
	comicId: number;
	chapterId: number;
	pageNumber: number;
	note: string;
	createdAt: string;
	updatedAt: string;
	comicTitle?: string;
	chapterNumber?: number | string;
}

export interface ReadingStreak {
	currentStreak: number;
	longestStreak: number;
	lastReadDate: string | null;
	totalChaptersCompleted: number;
}

export interface ChapterCompleteRewardResponse {
	eligible: boolean;
	alreadyClaimed: boolean;
	dailyLimitReached?: boolean;
	expUnits?: number;
	coinsGained?: number;
	streakBonusCoins?: number;
	level?: number;
	exp?: number;
	coinBalance?: number;
	levelUpOccurred?: boolean;
	streak?: ReadingStreak;
	message?: string;
}

const getAuthHeaders = (): Record<string, string> => {
	const token = localStorage.getItem(TOKEN_STORAGE_KEY);
	return token ? { Authorization: `Bearer ${token}` } : {};
};

export const fetchChapterNotes = async (
	comicId: number,
	chapterId: number,
): Promise<ReadingNote[]> => {
	const token = localStorage.getItem(TOKEN_STORAGE_KEY);
	if (!token) return [];

	const response = await fetch(`${API_URL}/reader/notes/${comicId}/${chapterId}`, {
		headers: getAuthHeaders(),
	});
	if (!response.ok) {
		throw new Error('Không thể tải ghi chú của chương này.');
	}
	const data = await response.json();
	return Array.isArray(data) ? data : [];
};

export const createReadingNote = async (payload: {
	comicId: number;
	chapterId: number;
	pageNumber: number;
	note: string;
}): Promise<ReadingNote> => {
	const response = await fetch(`${API_URL}/reader/notes`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			...getAuthHeaders(),
		},
		body: JSON.stringify(payload),
	});
	const data = await response.json();
	if (!response.ok) {
		throw new Error(data.error || 'Không thể lưu ghi chú.');
	}
	return data;
};

export const deleteReadingNote = async (noteId: number): Promise<void> => {
	const response = await fetch(`${API_URL}/reader/notes/${noteId}`, {
		method: 'DELETE',
		headers: getAuthHeaders(),
	});
	if (!response.ok) {
		const data = await response.json().catch(() => ({}));
		throw new Error(data.error || 'Không thể xoá ghi chú.');
	}
};

export const fetchReadingStreak = async (): Promise<ReadingStreak | null> => {
	const token = localStorage.getItem(TOKEN_STORAGE_KEY);
	if (!token) return null;

	const response = await fetch(`${API_URL}/reader/streak`, {
		headers: getAuthHeaders(),
	});
	if (!response.ok) return null;
	return response.json();
};

export const claimChapterCompleteReward = async (payload: {
	comicId: number;
	chapterId: number;
	pagesRead: number;
	totalPages: number;
	readingSeconds: number;
}): Promise<ChapterCompleteRewardResponse> => {
	const response = await fetch(`${API_URL}/reader/complete-chapter`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			...getAuthHeaders(),
		},
		body: JSON.stringify(payload),
	});
	const data = await response.json();
	if (!response.ok) {
		throw new Error(data.error || 'Không thể nhận thưởng hoàn thành chương.');
	}
	return data;
};
