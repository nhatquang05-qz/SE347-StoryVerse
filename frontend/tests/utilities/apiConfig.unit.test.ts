import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getApiBaseUrl, getApiOrigin } from '../../src/utils/apiConfig.ts';

describe('apiConfig (FE-BUG-001 regression)', () => {
	it('prefers VITE_API_BASE_URL and strips trailing slashes', () => {
		assert.equal(
			getApiBaseUrl({
				VITE_API_BASE_URL: 'https://api.storyverse.vn/api///',
				VITE_API_URL: 'https://legacy.storyverse.vn/api',
			}),
			'https://api.storyverse.vn/api',
		);
	});

	it('falls back to VITE_API_URL and then localhost default when env vars are missing', () => {
		assert.equal(
			getApiBaseUrl({ VITE_API_URL: 'https://staging.storyverse.vn/api/' }),
			'https://staging.storyverse.vn/api',
		);
		assert.equal(getApiBaseUrl({}), 'http://localhost:3000/api');
		assert.equal(getApiBaseUrl(undefined), 'http://localhost:3000/api');
	});

	it('derives API origin by removing only the trailing /api segment', () => {
		assert.equal(getApiOrigin('https://api.storyverse.vn/api'), 'https://api.storyverse.vn');
		assert.equal(getApiOrigin('https://api.storyverse.vn/api/'), 'https://api.storyverse.vn');
		assert.equal(getApiOrigin('http://localhost:3000/api'), 'http://localhost:3000');
	});
});
