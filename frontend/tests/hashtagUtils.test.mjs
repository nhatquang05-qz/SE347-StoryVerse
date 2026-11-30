import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
	getActiveHashtagAtCursor,
	replaceActiveHashtag,
	splitContentWithHashtags,
	normalizeHashtag,
} from '../src/utils/hashtagUtils.ts';

test('detects active hashtag at start, after space, and with Vietnamese characters', () => {
	assert.deepEqual(getActiveHashtagAtCursor('#', 1), { query: '', start: 0, end: 1 });
	assert.deepEqual(getActiveHashtagAtCursor('Đọc truyện #TuTiên', 18), {
		query: 'TuTiên',
		start: 11,
		end: 18,
	});
	assert.equal(getActiveHashtagAtCursor('email@test#abc', 14), null);
	assert.equal(getActiveHashtagAtCursor('#tag xong', 9), null);
});

test('replaces active hashtag cleanly and preserves surrounding text', () => {
	const text = 'Review bộ mới #rev rất hay';
	const match = getActiveHashtagAtCursor(text, 18);
	assert.ok(match);
	const result = replaceActiveHashtag(text, match, 'ReviewTruyen');
	assert.equal(result.nextText, 'Review bộ mới #ReviewTruyen rất hay');
	assert.equal(result.nextCursor, 'Review bộ mới #ReviewTruyen'.length);

	const endText = 'Thích #man';
	const endMatch = getActiveHashtagAtCursor(endText, endText.length);
	assert.ok(endMatch);
	const endResult = replaceActiveHashtag(endText, endMatch, 'Manga');
	assert.equal(endResult.nextText, 'Thích #Manga ');
	assert.equal(endResult.nextCursor, 'Thích #Manga '.length);
});

test('splits post content into plain text and clickable hashtag segments', () => {
	const segments = splitContentWithHashtags('Chào mọi người #StoryVerse và #TuTiên_2026!');
	assert.deepEqual(segments, [
		{ type: 'text', value: 'Chào mọi người ' },
		{ type: 'hashtag', value: '#StoryVerse', tag: 'StoryVerse' },
		{ type: 'text', value: ' và ' },
		{ type: 'hashtag', value: '#TuTiên_2026', tag: 'TuTiên_2026' },
		{ type: 'text', value: '!' },
	]);
});

test('normalizes hashtags consistently', () => {
	assert.equal(normalizeHashtag('  ##ReviewTruyen '), 'reviewtruyen');
	assert.equal(normalizeHashtag('#TuTiên'), 'tutiên');
});
