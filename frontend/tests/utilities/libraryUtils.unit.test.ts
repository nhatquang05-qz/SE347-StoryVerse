import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
	formatComicStatusLabel,
	getBookmarkUnlockSummary,
	groupUnlockedChaptersByComic,
	normalizeComicStatus,
	resolveLibraryImageUrl,
	sortLibraryComics,
	type UnlockedChapterRaw,
} from '../../src/utils/libraryUtils.ts';

describe('libraryUtils', () => {
	describe('groupUnlockedChaptersByComic', () => {
		it('returns empty array for empty input', () => {
			assert.deepEqual(groupUnlockedChaptersByComic([]), []);
		});

		it('groups unlocked chapters per comic and calculates partial/full unlock progress', () => {
			const raw: UnlockedChapterRaw[] = [
				{
					chapterId: 101,
					comicId: 1,
					title: 'Solo Leveling',
					coverImageUrl: '/uploads/sl.webp',
					author: 'Chugong',
					comicStatus: 'Completed',
					viewCount: 15000,
					averageRating: '4.8',
					totalChapters: 10,
					totalPaidChapters: 5,
					totalFreeChapters: 5,
					latestChapterNumber: 10,
					chapterNumber: 6,
					price: 50,
					unlockedAt: '2026-10-01T10:00:00.000Z',
				},
				{
					chapterId: 102,
					comicId: 1,
					title: 'Solo Leveling',
					coverImageUrl: '/uploads/sl.webp',
					author: 'Chugong',
					comicStatus: 'Completed',
					viewCount: 15000,
					averageRating: '4.8',
					totalChapters: 10,
					totalPaidChapters: 5,
					totalFreeChapters: 5,
					latestChapterNumber: 10,
					chapterNumber: 8,
					price: 50,
					unlockedAt: '2026-10-05T10:00:00.000Z',
				},
				{
					chapterId: 201,
					comicId: 2,
					title: 'One Piece',
					coverImageUrl: 'https://cdn.example.com/op.webp',
					author: 'Oda',
					comicStatus: 'Ongoing',
					totalChapters: 3,
					totalPaidChapters: 1,
					totalFreeChapters: 2,
					latestChapterNumber: 3,
					chapterNumber: 3,
					price: 100,
					unlockedAt: '2026-10-03T10:00:00.000Z',
				},
			];

			const result = groupUnlockedChaptersByComic(raw);
			assert.equal(result.length, 2);

			// Sorted by most recently unlocked first (comic 1 unlocked on Oct 5 > comic 2 on Oct 3)
			assert.equal(result[0].comicId, 1);
			assert.equal(result[0].unlockedChaptersCount, 2);
			assert.equal(result[0].firstUnlockedChapter, 6);
			assert.equal(result[0].latestUnlockedChapter, 8);
			assert.equal(result[0].remainingPaidChapters, 3);
			assert.equal(result[0].unlockStatus, 'partial');
			assert.equal(result[0].unlockProgressPercent, 40);
			assert.equal(result[0].totalCoinsSpent, 100);
			assert.equal(result[0].averageRating, 4.8);

			assert.equal(result[1].comicId, 2);
			assert.equal(result[1].unlockedChaptersCount, 1);
			assert.equal(result[1].remainingPaidChapters, 0);
			assert.equal(result[1].unlockStatus, 'full');
			assert.equal(result[1].unlockProgressPercent, 100);
		});

		it('deduplicates repeated chapterId entries', () => {
			const raw: UnlockedChapterRaw[] = [
				{
					chapterId: 501,
					comicId: 9,
					title: 'Test Comic',
					chapterNumber: 4,
					price: 30,
					totalPaidChapters: 2,
					unlockedAt: '2026-10-01T10:00:00.000Z',
				},
				{
					chapterId: 501,
					comicId: 9,
					title: 'Test Comic',
					chapterNumber: 4,
					price: 30,
					totalPaidChapters: 2,
					unlockedAt: '2026-10-02T10:00:00.000Z',
				},
			];

			const result = groupUnlockedChaptersByComic(raw);
			assert.equal(result.length, 1);
			assert.equal(result[0].unlockedChaptersCount, 1);
			assert.equal(result[0].totalCoinsSpent, 30);
		});
	});

	describe('getBookmarkUnlockSummary', () => {
		it('returns not-unlocked summary when comic is absent from unlocked map', () => {
			const summary = getBookmarkUnlockSummary(999, new Map());
			assert.equal(summary.hasUnlocked, false);
			assert.equal(summary.unlockStatus, 'none');
			assert.equal(summary.badgeLabel, 'Chưa mở chương trả phí');
		});

		it('returns full and partial labels when comic exists in unlocked map', () => {
			const comics = groupUnlockedChaptersByComic([
				{
					chapterId: 1,
					comicId: 10,
					title: 'Partial Story',
					chapterNumber: 5,
					price: 20,
					totalPaidChapters: 4,
					unlockedAt: '2026-10-01T10:00:00.000Z',
				},
				{
					chapterId: 2,
					comicId: 11,
					title: 'Full Story',
					chapterNumber: 2,
					price: 20,
					totalPaidChapters: 1,
					unlockedAt: '2026-10-01T10:00:00.000Z',
				},
			]);
			const map = new Map(comics.map((c) => [c.comicId, c]));

			const partialSummary = getBookmarkUnlockSummary(10, map);
			assert.equal(partialSummary.hasUnlocked, true);
			assert.equal(partialSummary.unlockStatus, 'partial');
			assert.equal(partialSummary.badgeLabel, 'Đã mở 1/4 chương · tới Ch. 5');

			const fullSummary = getBookmarkUnlockSummary(11, map);
			assert.equal(fullSummary.hasUnlocked, true);
			assert.equal(fullSummary.unlockStatus, 'full');
			assert.equal(fullSummary.badgeLabel, 'Đã mở trọn bộ (1 chương)');
		});
	});

	describe('sortLibraryComics', () => {
		it('sorts by most-unlocked and title without mutating original array', () => {
			const comics = groupUnlockedChaptersByComic([
				{
					chapterId: 1,
					comicId: 1,
					title: 'B Comic',
					chapterNumber: 1,
					price: 10,
					unlockedAt: '2026-10-01T10:00:00.000Z',
				},
				{
					chapterId: 2,
					comicId: 2,
					title: 'A Comic',
					chapterNumber: 1,
					price: 10,
					unlockedAt: '2026-10-02T10:00:00.000Z',
				},
				{
					chapterId: 3,
					comicId: 1,
					title: 'B Comic',
					chapterNumber: 2,
					price: 10,
					unlockedAt: '2026-10-01T12:00:00.000Z',
				},
			]);

			const byCount = sortLibraryComics(comics, 'most-unlocked');
			assert.equal(byCount[0].comicId, 1);
			assert.equal(byCount[1].comicId, 2);

			const byTitle = sortLibraryComics(comics, 'title');
			assert.equal(byTitle[0].title, 'A Comic');
			assert.equal(byTitle[1].title, 'B Comic');

			// Original remains sorted by recent (comic 2 on Oct 2 > comic 1 on Oct 1)
			assert.equal(comics[0].comicId, 2);
		});
	});

	describe('status and URL helpers', () => {
		it('normalizes and formats comic status labels', () => {
			assert.equal(normalizeComicStatus('completed'), 'Completed');
			assert.equal(normalizeComicStatus('Dropped'), 'Dropped');
			assert.equal(normalizeComicStatus(undefined), 'Ongoing');

			assert.equal(formatComicStatusLabel('Completed'), 'Hoàn thành');
			assert.equal(formatComicStatusLabel('Dropped'), 'Tạm dừng');
			assert.equal(formatComicStatusLabel('Ongoing'), 'Đang ra');
		});

		it('resolves relative and absolute cover image URLs', () => {
			assert.equal(
				resolveLibraryImageUrl('https://img.example.com/a.webp', 'http://localhost:3000'),
				'https://img.example.com/a.webp',
			);
			assert.equal(
				resolveLibraryImageUrl('/uploads/a.webp', 'http://localhost:3000/'),
				'http://localhost:3000/uploads/a.webp',
			);
			assert.equal(resolveLibraryImageUrl('', 'http://localhost:3000'), undefined);
		});
	});
});
