import { afterEach, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
	fetchComicBookmark,
	fetchUserBookmarks,
	removeReadingBookmark,
	saveReadingBookmark,
} from '../../src/utils/bookmarkApi.ts';
import { createJsonResponse, installMockFetch } from '../helpers/fetch.mock.ts';
import { installMockLocalStorage } from '../helpers/storage.mock.ts';
import { createBookmarkFixture } from '../fixtures/bookmarks.fixture.ts';

describe('bookmarkApi', () => {
	let storageMock: ReturnType<typeof installMockLocalStorage>;
	let fetchMock: ReturnType<typeof installMockFetch> | null = null;

	beforeEach(() => {
		storageMock = installMockLocalStorage();
	});

	afterEach(() => {
		fetchMock?.restore();
		fetchMock = null;
		storageMock.restore();
	});

	it('short-circuits without calling fetch when auth token is absent', async () => {
		fetchMock = installMockFetch(() => createJsonResponse({}));

		assert.deepEqual(await fetchUserBookmarks(), []);
		assert.equal(await fetchComicBookmark(101), null);
		assert.equal(
			await saveReadingBookmark({ comicId: 101, chapterId: 1, pageNumber: 2, totalPages: 10 }),
			null,
		);
		assert.equal(await removeReadingBookmark(101), false);
		assert.equal(fetchMock.calls.length, 0);
	});

	it('fetches user bookmarks with Bearer token and normalizes non-array response to []', async () => {
		storageMock.storage.setItem('storyverse_token', 'jwt-test-token');
		const bookmark = createBookmarkFixture();
		fetchMock = installMockFetch(() => createJsonResponse([bookmark]));

		const list = await fetchUserBookmarks();
		assert.equal(list.length, 1);
		assert.equal(list[0].comicId, 101);
		assert.equal(
			(fetchMock.calls[0].init?.headers as Record<string, string>).Authorization,
			'Bearer jwt-test-token',
		);

		fetchMock.restore();
		fetchMock = installMockFetch(() => createJsonResponse({ unexpected: true }));
		assert.deepEqual(await fetchUserBookmarks(), []);
	});

	it('throws on unauthorized or error responses for fetchUserBookmarks', async () => {
		storageMock.storage.setItem('storyverse_token', 'expired-token');
		fetchMock = installMockFetch(() => createJsonResponse({ error: 'Unauthorized' }, 401));

		await assert.rejects(() => fetchUserBookmarks(), /Không thể tải danh sách đọc tiếp\./);
	});

	it('fetches single comic bookmark and returns null on 404 or missing bookmark', async () => {
		storageMock.storage.setItem('storyverse_token', 'jwt-test-token');
		const bookmark = createBookmarkFixture({ comicId: 77 });
		fetchMock = installMockFetch(() => createJsonResponse({ bookmark }));

		const loaded = await fetchComicBookmark(77);
		assert.equal(loaded?.comicId, 77);
		assert.match(fetchMock.calls[0].url, /\/bookmarks\/77$/);

		fetchMock.restore();
		fetchMock = installMockFetch(() => createJsonResponse({ error: 'Not found' }, 404));
		assert.equal(await fetchComicBookmark(77), null);
	});

	it('saves reading bookmark via PUT with JSON body, Bearer token, and keepalive option', async () => {
		storageMock.storage.setItem('storyverse_token', 'jwt-save-token');
		const bookmark = createBookmarkFixture({ lastReadPage: 15 });
		fetchMock = installMockFetch(() => createJsonResponse({ bookmark }));

		const payload = { comicId: 101, chapterId: 501, pageNumber: 15, totalPages: 20 };
		const saved = await saveReadingBookmark(payload, { keepalive: true });

		assert.equal(saved?.lastReadPage, 15);
		assert.equal(fetchMock.calls[0].init?.method, 'PUT');
		assert.equal(fetchMock.calls[0].init?.keepalive, true);
		assert.deepEqual(JSON.parse(String(fetchMock.calls[0].init?.body)), payload);
		assert.equal(
			(fetchMock.calls[0].init?.headers as Record<string, string>).Authorization,
			'Bearer jwt-save-token',
		);

		fetchMock.restore();
		fetchMock = installMockFetch(() => createJsonResponse({ error: 'Fail' }, 500));
		await assert.rejects(() => saveReadingBookmark(payload), /Không thể lưu vị trí đọc\./);
	});

	it('deletes reading bookmark via DELETE and handles error responses', async () => {
		storageMock.storage.setItem('storyverse_token', 'jwt-del-token');
		fetchMock = installMockFetch(() => createJsonResponse({ deleted: true }));

		const deleted = await removeReadingBookmark(101);
		assert.equal(deleted, true);
		assert.equal(fetchMock.calls[0].init?.method, 'DELETE');
		assert.match(fetchMock.calls[0].url, /\/bookmarks\/101$/);

		fetchMock.restore();
		fetchMock = installMockFetch(() => createJsonResponse({ error: 'Denied' }, 403));
		await assert.rejects(
			() => removeReadingBookmark(101),
			/Không thể xóa truyện khỏi mục đọc tiếp\./,
		);
	});
});
