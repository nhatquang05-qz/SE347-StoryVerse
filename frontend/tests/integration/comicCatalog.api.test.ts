import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { fetchComicCatalog } from '../../src/utils/comicCatalog.ts';
import { createJsonResponse, installMockFetch } from '../helpers/fetch.mock.ts';

describe('comicCatalog API (fetchComicCatalog)', () => {
	let fetchMock: ReturnType<typeof installMockFetch> | null = null;

	afterEach(() => {
		fetchMock?.restore();
		fetchMock = null;
	});

	it('fetches paginated catalog pages and normalizes digital flags, genres, and numeric fields', async () => {
		fetchMock = installMockFetch((url) => {
			if (url.includes('page=1')) {
				return createJsonResponse({
					data: [
						{
							id: 1,
							title: 'Comic One',
							isDigital: '1',
							genres: 'Action, Fantasy',
							price: '45000',
							viewCount: '320',
							averageRating: '4.5',
						},
					],
					pagination: { totalPages: 2 },
				});
			}
			return createJsonResponse({
				data: [
					{
						id: 2,
						title: 'Comic Two',
						isDigital: 0,
						genres: [{ id: 3, name: 'Comedy' }],
						price: null,
						views: 150,
						averageRating: null,
					},
				],
				pagination: { totalPages: 2 },
			});
		});

		const controller = new AbortController();
		const comics = await fetchComicCatalog('https://api.test.local/api', controller.signal);

		assert.equal(fetchMock.calls.length, 2);
		assert.equal(fetchMock.calls[0].url, 'https://api.test.local/api/comics?limit=1000&page=1');
		assert.equal(fetchMock.calls[1].url, 'https://api.test.local/api/comics?limit=1000&page=2');
		assert.equal(fetchMock.calls[0].init?.signal, controller.signal);

		assert.equal(comics.length, 2);
		assert.equal(comics[0].isDigital, true);
		assert.equal(comics[0].price, 45000);
		assert.equal(comics[0].views, 320);
		assert.equal(comics[0].averageRating, 4.5);
		assert.deepEqual(comics[0].genres, [
			{ id: 0, name: 'Action' },
			{ id: 1, name: 'Fantasy' },
		]);

		assert.equal(comics[1].isDigital, false);
		assert.equal(comics[1].price, 0);
		assert.equal(comics[1].views, 150);
		assert.equal(comics[1].averageRating, 0);
	});

	it('supports plain array response payloads without pagination wrapper', async () => {
		fetchMock = installMockFetch(() =>
			createJsonResponse([{ id: 9, title: 'Solo', isDigital: true, price: 10000 }]),
		);

		const comics = await fetchComicCatalog('https://api.test.local/api');
		assert.equal(comics.length, 1);
		assert.equal(comics[0].id, 9);
	});

	it('throws Vietnamese error when HTTP response is not OK', async () => {
		fetchMock = installMockFetch(() => createJsonResponse({ error: 'Server error' }, 500));

		await assert.rejects(
			() => fetchComicCatalog('https://api.test.local/api'),
			/Không thể tải danh sách truyện\./,
		);
	});

	it('throws Vietnamese error when response payload is not an array', async () => {
		fetchMock = installMockFetch(() => createJsonResponse({ data: 'invalid' }, 200));

		await assert.rejects(
			() => fetchComicCatalog('https://api.test.local/api'),
			/Dữ liệu truyện không hợp lệ\./,
		);
	});
});
