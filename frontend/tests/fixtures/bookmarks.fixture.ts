import type { ReadingBookmark } from '../../src/types/comicTypes.ts';

export const createBookmarkFixture = (
	overrides: Partial<ReadingBookmark> = {},
): ReadingBookmark => ({
	comicId: 101,
	comicTitle: 'Thám Tử Lừng Danh',
	comicAuthor: 'Gosho Aoyama',
	coverImageUrl: 'https://cdn.example.com/conan.webp',
	comicStatus: 'Ongoing',
	lastReadChapterId: 501,
	chapterNumber: 12,
	chapterTitle: 'Vụ án bí ẩn',
	lastReadPage: 8,
	totalPages: 20,
	totalChapters: 50,
	updatedAt: '2026-05-15T10:00:00.000Z',
	...overrides,
});
