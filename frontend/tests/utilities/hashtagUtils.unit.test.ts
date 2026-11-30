import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
	getActiveHashtagAtCursor,
	normalizeHashtag,
	replaceActiveHashtag,
	splitContentWithHashtags,
} from '../../src/utils/hashtagUtils.ts';

describe('hashtagUtils', () => {
	describe('normalizeHashtag', () => {
		it('trims whitespace, strips leading #, normalizes Unicode NFC, and lowercases', () => {
			assert.equal(normalizeHashtag('  ###StoryVerse  '), 'storyverse');
			const nfd = 'Truye\u0323\u0302n'.normalize('NFD');
			assert.equal(normalizeHashtag(`#${nfd}`), nfd.normalize('NFC').toLowerCase());
		});
	});

	describe('getActiveHashtagAtCursor', () => {
		it('detects active hashtag at start, after whitespace, or after punctuation', () => {
			assert.deepEqual(getActiveHashtagAtCursor('#manga', 6), {
				query: 'manga',
				start: 0,
				end: 6,
			});
			assert.deepEqual(getActiveHashtagAtCursor('Đọc (#truyện_hay)', 10), {
				query: 'truyện_hay',
				start: 5,
				end: 16,
			});
		});

		it('returns null when # is attached to a word or exceeds max length 50', () => {
			assert.equal(getActiveHashtagAtCursor('abc#tag', 7), null);
			const longTag = `#${'a'.repeat(51)}`;
			assert.equal(getActiveHashtagAtCursor(longTag, longTag.length), null);
		});

		it('handles out-of-bounds cursor positions safely', () => {
			assert.deepEqual(getActiveHashtagAtCursor('#ok', 999), {
				query: 'ok',
				start: 0,
				end: 3,
			});
			assert.equal(getActiveHashtagAtCursor('#ok', -5), null);
		});
	});

	describe('replaceActiveHashtag', () => {
		it('replaces active hashtag, appends trailing space when needed, and computes next cursor', () => {
			const text = 'Thích #one';
			const match = getActiveHashtagAtCursor(text, text.length);
			assert.ok(match);
			const replaced = replaceActiveHashtag(text, match, '##OnePiece');
			assert.equal(replaced.nextText, 'Thích #OnePiece ');
			assert.equal(replaced.nextCursor, 'Thích #OnePiece '.length);
		});

		it('does not add duplicate space when suffix already starts with whitespace', () => {
			const text = 'Đọc #na ngay';
			const match = getActiveHashtagAtCursor(text, 7);
			assert.ok(match);
			const replaced = replaceActiveHashtag(text, match, 'Naruto');
			assert.equal(replaced.nextText, 'Đọc #Naruto ngay');
			assert.equal(replaced.nextCursor, 'Đọc #Naruto'.length);
		});
	});

	describe('splitContentWithHashtags', () => {
		it('returns empty array for empty content', () => {
			assert.deepEqual(splitContentWithHashtags(''), []);
		});

		it('splits plain text and Vietnamese hashtags preserving order and raw values', () => {
			const segments = splitContentWithHashtags('Đọc #HànhĐộng và #One_Piece!');
			assert.deepEqual(segments, [
				{ type: 'text', value: 'Đọc ' },
				{ type: 'hashtag', value: '#HànhĐộng', tag: 'HànhĐộng' },
				{ type: 'text', value: ' và ' },
				{ type: 'hashtag', value: '#One_Piece', tag: 'One_Piece' },
				{ type: 'text', value: '!' },
			]);
		});

		it('ignores # inside non-delimited tokens like URLs or words', () => {
			const segments = splitContentWithHashtags('foo#bar baz');
			assert.deepEqual(segments, [{ type: 'text', value: 'foo#bar baz' }]);
		});
	});
});
