import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { formatChatHistory, stripHtml } from '../../src/components/chatbot/ChatbotLogic.ts';

describe('ChatbotLogic pure helpers', () => {
	describe('stripHtml', () => {
		it('strips HTML tags and collapses extra whitespace', () => {
			assert.equal(
				stripHtml('<p>Chào <strong>StoryVerse</strong>!</p>\n  <div>Đọc   ngay</div>'),
				'Chào StoryVerse ! Đọc ngay',
			);
			assert.equal(stripHtml('Plain text'), 'Plain text');
			assert.equal(stripHtml(''), '');
		});
	});

	describe('formatChatHistory', () => {
		it('maps model role to assistant and strips HTML from parts', () => {
			const formatted = formatChatHistory([
				{ role: 'model', parts: '<p>Xin chào <b>bạn</b></p>', timestamp: '10:00' },
				{ role: 'user', parts: 'Gợi ý truyện hành động', timestamp: '10:01' },
			]);

			assert.deepEqual(formatted, [
				{ role: 'assistant', content: 'Xin chào bạn' },
				{ role: 'user', content: 'Gợi ý truyện hành động' },
			]);
		});
	});
});
