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
});
