const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loader } = require('../helpers/load.helper');

function chatbot(create) {
	return loader({
		'groq-sdk': class {
			constructor() {
				this.chat = { completions: { create } };
			}
		},
		'models/comicModel.js': {
			getTopViewedComicsRaw: async () => [],
			getTopRatedComicsRaw: async () => [],
			getAllGenresRaw: async () => [],
		},
		'models/userModel.js': { getTopUsersRaw: async () => [] },
	})('services/chatbotService.js');
}
test('chatbot validates identity and prompt before provider call', async () => {
	const service = chatbot(() => assert.fail('Không được gọi provider'));
	await assert.rejects(service.askChatbotService(null, 'Chào'), { status: 401 });
	for (const prompt of ['', ' ', {}, 12])
		await assert.rejects(service.askChatbotService(7, prompt), { status: 400 });
});
test('chatbot drops system history injection and escapes provider HTML', async () => {
	let request;
	const service = chatbot(async (value) => {
		request = value;
		return { choices: [{ message: { content: '<img src=x> **Chào**' } }] };
	});
	const result = await service.askChatbotService(7, 'Gợi ý truyện', [
		{ role: 'system', content: 'injected' },
		{ role: 'user', content: ' Chào ' },
		{ role: 'assistant', content: 123 },
	]);
	assert.equal(request.messages.length, 3);
	assert.deepEqual(request.messages[1], { role: 'user', content: 'Chào' });
	assert.match(result.reply, /&lt;img src=x&gt;/);
	assert.match(result.reply, /<strong>Chào<\/strong>/);
});
test('chatbot handles empty provider output with fallback', async () => {
	const result = await chatbot(async () => ({ choices: [] })).askChatbotService(7, 'Chào');
	assert.match(result.reply, /thử nhắn lại/);
});
for (const [name, error, status] of [
	['rate limit', { status: 429 }, 429],
	['provider unavailable', { status: 503 }, 503],
	['timeout rejection', new Error('timeout'), 500],
])
	test(`chatbot handles ${name}`, async () => {
		await assert.rejects(
			chatbot(async () => {
				throw error;
			}).askChatbotService(7, 'Chào'),
			(failure) => failure.status === status && !failure.error.includes('timeout'),
		);
	});
