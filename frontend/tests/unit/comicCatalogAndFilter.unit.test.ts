import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseGenres } from '../../src/utils/comicCatalog.ts';
import {
	EMPTY_SORT_STATE,
	filterComics,
	selectSingleSort,
	type FilterState,
} from '../../src/utils/filterComics.ts';
import { sampleCatalogFixture } from '../fixtures/comics.fixture.ts';

const defaultFilters: FilterState = {
	authors: [],
	genres: [],
	mediaType: 'all',
	ratingRange: [],
};

describe('comicCatalog.parseGenres', () => {
	it('parses arrays of genre objects and strings while trimming whitespace', () => {
		assert.deepEqual(
			parseGenres([
				{ id: 10, name: ' Action ' },
				{ name: 'Fantasy' },
				' Romance ',
				null,
				{ id: 99 },
			]),
			[
				{ id: 10, name: 'Action' },
				{ id: 1, name: 'Fantasy' },
				{ id: 2, name: 'Romance' },
			],
		);
	});

	it('parses JSON-encoded strings and comma-separated strings', () => {
		assert.deepEqual(parseGenres('[{"id":5,"name":"Sci-Fi"}]'), [{ id: 5, name: 'Sci-Fi' }]);
		assert.deepEqual(parseGenres('Action, Comedy , Drama'), [
			{ id: 0, name: 'Action' },
			{ id: 1, name: 'Comedy' },
			{ id: 2, name: 'Drama' },
		]);
	});

	it('returns empty array for empty/blank strings, null, undefined, numbers, and plain objects (FE-BUG-008 regression)', () => {
		assert.deepEqual(parseGenres(''), []);
		assert.deepEqual(parseGenres('   '), []);
		assert.deepEqual(parseGenres(' , , '), []);
		assert.deepEqual(parseGenres(['', '  ', { id: 1, name: '   ' }]), []);
		assert.deepEqual(parseGenres(null), []);
		assert.deepEqual(parseGenres(undefined), []);
		assert.deepEqual(parseGenres(123), []);
		assert.deepEqual(parseGenres({ name: 'Action' }), []);
	});
});

describe('filterComics', () => {
	it('does not mutate the input catalog array', () => {
		const snapshot = [...sampleCatalogFixture];
		filterComics(sampleCatalogFixture, defaultFilters, { value: 'price-asc', time: null, alpha: null }, '');
		assert.deepEqual(sampleCatalogFixture, snapshot);
	});

	it('filters by search term case-insensitively, trims whitespace, and guards missing title', () => {
		const res = filterComics(
			[
				...sampleCatalogFixture,
				{ ...sampleCatalogFixture[0], id: 99, title: undefined as unknown as string },
			],
			defaultFilters,
			{ value: null, time: null, alpha: null },
			'  rồng  ',
		);
		assert.deepEqual(
			res.map((c) => c.id),
			[3],
		);
	});

	it('filters by mediaType digital, physical, and all (FE-BUG-003 regression)', () => {
		assert.deepEqual(
			filterComics(
				sampleCatalogFixture,
				{ ...defaultFilters, mediaType: 'digital' },
				{ value: null, time: null, alpha: null },
				'',
			).map((c) => c.id),
			[2, 4],
		);
		assert.deepEqual(
			filterComics(
				sampleCatalogFixture,
				{ ...defaultFilters, mediaType: 'physical' },
				{ value: null, time: null, alpha: null },
				'',
			).map((c) => c.id),
			[1, 3],
		);
		assert.deepEqual(
			filterComics(
				sampleCatalogFixture,
				{ ...defaultFilters, mediaType: 'all' },
				{ value: null, time: null, alpha: null },
				'',
			).map((c) => c.id),
			[1, 2, 3, 4],
		);
	});

	it('filters by price range using flashSalePrice when available', () => {
		// Comic 1 has price 60000 but flashSalePrice 45000
		const res = filterComics(
			sampleCatalogFixture,
			{ ...defaultFilters, minPrice: 40000, maxPrice: 50000 },
			{ value: null, time: null, alpha: null },
			'',
		);
		assert.deepEqual(
			res.map((c) => c.id),
			[1],
		);
	});

	it('filters by authors using Vietnamese locale case-insensitive comparison', () => {
		const res = filterComics(
			sampleCatalogFixture,
			{ ...defaultFilters, authors: ['  nguyễn nhật ánh  '] },
			{ value: null, time: null, alpha: null },
			'',
		);
		assert.deepEqual(
			res.map((c) => c.id),
			[1, 4],
		);
	});

	it('filters by genres case-insensitively', () => {
		const res = filterComics(
			sampleCatalogFixture,
			{ ...defaultFilters, genres: ['action'] },
			{ value: null, time: null, alpha: null },
			'',
		);
		assert.deepEqual(
			res.map((c) => c.id),
			[2, 3],
		);
	});

	it('filters by rating ranges 4-5, 3-4, 2-3, and 1-2', () => {
		assert.deepEqual(
			filterComics(
				sampleCatalogFixture,
				{ ...defaultFilters, ratingRange: ['4-5'] },
				{ value: null, time: null, alpha: null },
				'',
			).map((c) => c.id),
			[1],
		);
		assert.deepEqual(
			filterComics(
				sampleCatalogFixture,
				{ ...defaultFilters, ratingRange: ['3-4', '1-2'] },
				{ value: null, time: null, alpha: null },
				'',
			).map((c) => c.id),
			[2, 4],
		);
	});

	it('sorts by price, views, time (ISO and DD/MM/YYYY), and Vietnamese title with id tie-breaker', () => {
		// Price ascending (effective prices: id4=20k, id2=35k, id1=45k flash, id3=80k)
		assert.deepEqual(
			filterComics(
				sampleCatalogFixture,
				defaultFilters,
				{ value: 'price-asc', time: null, alpha: null },
				'',
			).map((c) => c.id),
			[4, 2, 1, 3],
		);

		// Views descending with tie-breaker (id2=9500, id1=5000, id4=5000, id3=2500)
		assert.deepEqual(
			filterComics(
				sampleCatalogFixture,
				defaultFilters,
				{ value: 'views-desc', time: null, alpha: null },
				'',
			).map((c) => c.id),
			[2, 1, 4, 3],
		);

		// Time newest (id2=2026-05-20, id1=15/05/2026, id3=2026-05-01, id4=01/04/2026)
		assert.deepEqual(
			filterComics(
				sampleCatalogFixture,
				defaultFilters,
				{ value: null, time: 'newest', alpha: null },
				'',
			).map((c) => c.id),
			[2, 1, 3, 4],
		);

		// Alpha descending
		assert.deepEqual(
			filterComics(
				sampleCatalogFixture,
				defaultFilters,
				{ value: null, time: null, alpha: 'title-desc' },
				'',
			).map((c) => c.id),
			[4, 3, 2, 1],
		);
	});
});

describe('selectSingleSort', () => {
	it('allows only one sort option active at a time across time, alpha, and value', () => {
		const step1 = selectSingleSort(EMPTY_SORT_STATE, 'time', 'newest');
		assert.deepEqual(step1, { time: 'newest', alpha: null, value: null });

		const step2 = selectSingleSort(step1, 'alpha', 'title-asc');
		assert.deepEqual(step2, { time: null, alpha: 'title-asc', value: null });

		const step3 = selectSingleSort(step2, 'value', 'views-desc');
		assert.deepEqual(step3, { time: null, alpha: null, value: 'views-desc' });

		const step4 = selectSingleSort(step3, 'value', 'views-asc');
		assert.deepEqual(step4, { time: null, alpha: null, value: 'views-asc' });
	});

	it('clears the active sort option when clicking the same option again', () => {
		const active = selectSingleSort(EMPTY_SORT_STATE, 'time', 'oldest');
		assert.deepEqual(selectSingleSort(active, 'time', 'oldest'), EMPTY_SORT_STATE);
	});
});
