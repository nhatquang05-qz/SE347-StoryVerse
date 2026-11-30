const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loader } = require('../helpers/load.helper');

for (const [name, price, userId, purchased, unlocked, expected] of [
	['free', 0, null, false, false, 200],
	['paid anonymous', 10, null, false, false, 401],
	['paid denied', 10, 7, false, false, 403],
	['full purchase', 10, 7, true, false, 200],
	['unlocked', 10, 7, false, true, 200],
])
	test(`chapter access ${name}`, async () => {
		let views = 0;
		const service = loader({
			'models/comicModel.js': {
				getChapterRaw: async () => ({ id: 1, price, contentUrls: '["page.jpg"]' }),
				findFullPurchase: async () => purchased,
				findUnlockedChapter: async () => unlocked,
				incrementChapterViewCount: async () => {
					views++;
				},
			},
			'models/userModel.js': { findUserById: async () => ({ email: 'reader@example.test' }) },
		})('services/comicService.js');
		if (expected === 200)
			assert.deepEqual((await service.getChapterContentService(2, 1, userId)).contentUrls, [
				'page.jpg',
			]);
		else
			await assert.rejects(service.getChapterContentService(2, 1, userId), {
				status: expected,
			});
		assert.equal(views, expected === 200 ? 1 : 0);
	});
test('chapter unlock rejects insufficient coins before writing', async () => {
	const service = loader({
		'db/connection.js': { withTransaction: async (fn) => fn({}) },
		'models/comicModel.js': {
			findChapterForUnlock: async () => ({ price: 20, comicId: 1 }),
			findUnlockedChapter: async () => false,
		},
		'models/userModel.js': {
			findUserById: async () => ({ coinBalance: 10, level: 1, exp: 0 }),
		},
	})('services/comicService.js');
	await assert.rejects(service.unlockChapterService(7, 1), { status: 400 });
});
test('comic and chapter require mandatory fields', async () => {
	const service = loader()('services/comicService.js');
	await assert.rejects(service.addComicService({}), { status: 400 });
	await assert.rejects(service.addChapterService(1, { chapterNumber: 1, contentUrls: [] }), {
		status: 400,
	});
	await assert.rejects(service.searchComicsService(''), { status: 400 });
});
test('bookmark clamps page and scopes write to owner and chapter', async () => {
	let args;
	const service = loader({
		'models/bookmarkModel.js': {
			findChapterForComic: async (comicId, chapterId) => {
				assert.equal(comicId, 1);
				assert.equal(chapterId, 2);
				return {};
			},
			upsertBookmarkRaw: async (...values) => {
				args = values;
			},
			getUserBookmarkByComicRaw: async () => ({
				comicId: 1,
				lastReadChapterId: 2,
				lastReadPage: 3,
				totalPages: 3,
			}),
		},
	})('services/bookmarkService.js');
	const result = await service.saveBookmarkService(7, {
		comicId: '1',
		chapterId: 2,
		pageNumber: 9,
		totalPages: 3,
	});
	assert.deepEqual(args, [7, 1, 2, 3, 3]);
	assert.equal(result.bookmark.lastReadPage, 3);
});
test('bookmark rejects chapter belonging to another comic', async () => {
	const service = loader({
		'models/bookmarkModel.js': { findChapterForComic: async () => null },
	})('services/bookmarkService.js');
	await assert.rejects(service.saveBookmarkService(7, { comicId: 1, chapterId: 2 }), {
		status: 404,
	});
});
test('hashtag normalization preserves Vietnamese and deduplicates', () => {
	const service = loader()('services/hashtagService.js');
	assert.equal(service.normalizeTagName(' ##TRUYỆN '), 'truyện');
	assert.deepEqual(service.extractHashtags('#Truyện #truyện #Manga'), [
		{ name: 'Truyện', normalizedName: 'truyện' },
		{ name: 'Manga', normalizedName: 'manga' },
	]);
});
test('chat rejects empty content and formats persisted message', async () => {
	const service = loader({
		'models/chatModel.js': {
			postMessageRaw: async () => 3,
			getMessageByIdRaw: async () => ({
				id: 3,
				userId: 7,
				createdAt: '2030-01-01T00:00:00Z',
				message: 'Chào',
				likes: '1,2',
			}),
		},
	})('services/chatService.js');
	await assert.rejects(service.postMessageService(7, null, null, ''), { status: 400 });
	const result = await service.postMessageService(7, null, null, 'Chào');
	assert.equal(result.userId, '7');
	assert.equal(result.message, 'Chào');
	assert.deepEqual(result.likes, ['1', '2']);
});
