import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
	BadWords,
	allForbiddenWords,
	cleanText,
	isProfane,
} from '../../src/utils/profanityList.ts';

describe('profanityList', () => {
	it('exports a non-empty list of forbidden words', () => {
		assert.ok(BadWords.length > 0);
		assert.deepEqual(allForbiddenWords, BadWords);
	});

	it('detects ASCII profane words case-insensitively on word boundaries', () => {
		assert.equal(isProfane('This is fuck bad'), true);
		assert.equal(isProfane('SHIT happened'), true);
		assert.equal(isProfane('dm bạn nhé'), true);
		assert.equal(isProfane('Truyện rất hay và ý nghĩa'), false);
	});

	it('replaces matched ASCII profane words with *** while preserving clean text', () => {
		assert.equal(cleanText('What the shit is this'), 'What the *** is this');
		assert.equal(cleanText('Xin chào StoryVerse'), 'Xin chào StoryVerse');
	});

	it('detects and cleans Vietnamese accented profane words without false positives (FE-BUG-002 regression)', () => {
		assert.equal(isProfane('Đồ chó quá đáng'), true);
		assert.equal(isProfane('ĐỤ quá trời'), true);
		assert.equal(isProfane('thật là súc vật'), true);
		assert.equal(cleanText('Đồ chó và súc vật'), 'Đồ *** và ***');

		// Must not flag benign words or former leftover test token "abc"
		assert.equal(isProfane('abc xyz 123'), false);
		assert.equal(isProfane('Tôi bị chóng mặt quá'), false);
		assert.equal(cleanText('abc chóng mặt'), 'abc chóng mặt');
	});
});
