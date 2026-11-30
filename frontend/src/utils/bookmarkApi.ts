import type { ReadingBookmark } from '../types/comicTypes';

const API_URL = import.meta.env?.VITE_API_BASE_URL || 'http://localhost:3000/api';
const TOKEN_STORAGE_KEY = 'storyverse_token';

const getAuthToken = (): string | null => localStorage.getItem(TOKEN_STORAGE_KEY);

export const fetchUserBookmarks = async (): Promise<ReadingBookmark[]> => {
	const token = getAuthToken();
	if (!token) return [];

	const response = await fetch(`${API_URL}/bookmarks`, {
		headers: { Authorization: `Bearer ${token}` },
	});

	if (!response.ok) {
		throw new Error('Không thể tải danh sách đọc tiếp.');
	}

	const data: ReadingBookmark[] = await response.json();
	return Array.isArray(data) ? data : [];
};

export const fetchComicBookmark = async (comicId: number): Promise<ReadingBookmark | null> => {
	const token = getAuthToken();
	if (!token) return null;

	const response = await fetch(`${API_URL}/bookmarks/${comicId}`, {
		headers: { Authorization: `Bearer ${token}` },
	});

	if (!response.ok) {
		return null;
	}

	const data: { bookmark: ReadingBookmark | null } = await response.json();
	return data.bookmark ?? null;
};

export interface SaveBookmarkPayload {
	comicId: number;
	chapterId: number;
	pageNumber: number;
	totalPages: number;
}

export const saveReadingBookmark = async (
	payload: SaveBookmarkPayload,
	options?: { keepalive?: boolean },
): Promise<ReadingBookmark | null> => {
	const token = getAuthToken();
	if (!token) return null;

	const response = await fetch(`${API_URL}/bookmarks`, {
		method: 'PUT',
		headers: {
			'Content-Type': 'application/json',
			Authorization: `Bearer ${token}`,
		},
		body: JSON.stringify(payload),
		keepalive: options?.keepalive ?? false,
	});

	if (!response.ok) {
		throw new Error('Không thể lưu vị trí đọc.');
	}

	const data: { bookmark: ReadingBookmark | null } = await response.json();
	return data.bookmark ?? null;
};

export const removeReadingBookmark = async (comicId: number): Promise<boolean> => {
	const token = getAuthToken();
	if (!token) return false;

	const response = await fetch(`${API_URL}/bookmarks/${comicId}`, {
		method: 'DELETE',
		headers: { Authorization: `Bearer ${token}` },
	});

	if (!response.ok) {
		throw new Error('Không thể xóa truyện khỏi mục đọc tiếp.');
	}

	const data: { deleted: boolean } = await response.json();
	return Boolean(data.deleted);
};
