import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
	buildReaderResumeUrl,
	calculateReadingProgress,
	formatRelativeReadTime,
} from '../../src/utils/bookmarkUtils.ts';

describe('bookmarkUtils', () => {
	describe('calculateReadingProgress', () => {
		it('calculates rounded reading percentage for normal pages', () => {
			assert.equal(calculateReadingProgress(5, 20), 25);
			assert.equal(calculateReadingProgress(1, 3), 33);
			assert.equal(calculateReadingProgress(20, 20), 100);
		});

		it('clamps out-of-range, zero, negative, and fractional inputs safely', () => {
			assert.equal(calculateReadingProgress(0, 10), 10);
			assert.equal(calculateReadingProgress(-5, 10), 10);
			assert.equal(calculateReadingProgress(99, 10), 100);
			assert.equal(calculateReadingProgress(1, 0), 100);
			assert.equal(calculateReadingProgress(2.9, 10.9), 20);
		});
	});

	describe('buildReaderResumeUrl', () => {
		it('builds base chapter URL when pageNumber is omitted or <= 1', () => {
			assert.equal(buildReaderResumeUrl(42, 7), '/read/42/7');
			assert.equal(buildReaderResumeUrl(42, '7.5', 1), '/read/42/7.5');
			assert.equal(buildReaderResumeUrl(42, 7, 0), '/read/42/7');
		});

		it('appends floored page query param when pageNumber > 1', () => {
			assert.equal(buildReaderResumeUrl(42, 7, 5), '/read/42/7?page=5');
			assert.equal(buildReaderResumeUrl(42, 7, 5.8), '/read/42/7?page=5');
		});
	});

	describe('formatRelativeReadTime', () => {
		const fixedNow = Date.parse('2026-05-20T12:00:00.000Z');

		it('formats seconds, minutes, hours, and days deterministically', () => {
			assert.equal(
				formatRelativeReadTime('2026-05-20T11:59:30.000Z', fixedNow),
				'Vừa xong',
			);
			assert.equal(
				formatRelativeReadTime('2026-05-20T11:45:00.000Z', fixedNow),
				'15 phút trước',
			);
			assert.equal(
				formatRelativeReadTime('2026-05-20T09:00:00.000Z', fixedNow),
				'3 giờ trước',
			);
			assert.equal(
				formatRelativeReadTime('2026-05-15T12:00:00.000Z', fixedNow),
				'5 ngày trước',
			);
		});

		it('clamps future timestamps to Vừa xong and returns empty string for invalid dates', () => {
			assert.equal(
				formatRelativeReadTime('2026-05-20T12:05:00.000Z', fixedNow),
				'Vừa xong',
			);
			assert.equal(formatRelativeReadTime('not-a-date', fixedNow), '');
		});

		it('falls back to vi-VN locale date when older than 30 days', () => {
			const olderIso = '2026-01-05T00:00:00.000Z';
			const expected = new Date(Date.parse(olderIso)).toLocaleDateString('vi-VN');
			assert.equal(formatRelativeReadTime(olderIso, fixedNow), expected);
		});
	});
});
