import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getBotResponse } from '../../src/components/chatbot/ChatbotLogic.ts';
import {
	createJsonResponse,
	createTextResponse,
	installMockFetch,
} from '../helpers/fetch.mock.ts';

describe('ChatbotLogic API (getBotResponse)', () => {
	let fetchMock: ReturnType<typeof installMockFetch> | null = null;

	afterEach(() => {
		fetchMock?.restore();
		fetchMock = null;
	});

	it('sends POST /chatbot/ask with Bearer header and HTML-stripped history, returning reply', async () => {
		fetchMock = installMockFetch(() =>
			createJsonResponse({ reply: '<p>Gợi ý truyện: One Piece!</p>' }),
		);

		const reply = await getBotResponse(
			'Gợi ý truyện hay',
			[{ role: 'model', parts: '<p>Chào <strong>bạn</strong>!</p>' }],
			'jwt-bot-token',
		);

		assert.equal(reply, '<p>Gợi ý truyện: One Piece!</p>');
		assert.equal(fetchMock.calls.length, 1);
		assert.match(fetchMock.calls[0].url, /\/chatbot\/ask$/);
		assert.equal(fetchMock.calls[0].init?.method, 'POST');
		assert.equal(
			(fetchMock.calls[0].init?.headers as Record<string, string>).Authorization,
			'Bearer jwt-bot-token',
		);
		assert.deepEqual(JSON.parse(String(fetchMock.calls[0].init?.body)), {
			message: 'Gợi ý truyện hay',
			history: [{ role: 'assistant', content: 'Chào bạn !' }],
		});
	});

	it('returns fallback message when server responds 200 with empty reply', async () => {
		fetchMock = installMockFetch(() => createJsonResponse({}));

		const reply = await getBotResponse('Alo', [], 'jwt-bot-token');
		assert.match(reply, /Storia chưa nghe rõ lắm/);
	});

	it('returns API error field on non-OK JSON response, or default error fallback', async () => {
		fetchMock = installMockFetch(() =>
			createJsonResponse({ error: 'Bạn đã vượt quá giới hạn câu hỏi.' }, 429),
		);
		const rateLimited = await getBotResponse('Spam', [], 'jwt-bot-token');
		assert.equal(rateLimited, 'Bạn đã vượt quá giới hạn câu hỏi.');

		fetchMock.restore();
		fetchMock = installMockFetch(() => createJsonResponse({}, 500));
		const genericError = await getBotResponse('Hello', [], 'jwt-bot-token');
		assert.match(genericError, /Storia đang gặp trục trặc nhỏ xíu/);
	});

	it('handles network timeouts/rejections and non-JSON responses gracefully', async () => {
		fetchMock = installMockFetch(() => Promise.reject(new Error('Network timeout')));
		const netErr = await getBotResponse('Hello', [], 'jwt-bot-token');
		assert.match(netErr, /kết nối mạng hơi chập chờn/);

		fetchMock.restore();
		fetchMock = installMockFetch(() => createTextResponse('<html>502 Bad Gateway</html>', 502));
		const invalidJson = await getBotResponse('Hello', [], 'jwt-bot-token');
		assert.match(invalidJson, /kết nối mạng hơi chập chờn/);
	});
});
