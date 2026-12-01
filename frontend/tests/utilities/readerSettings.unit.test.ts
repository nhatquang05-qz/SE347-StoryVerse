import test from 'node:test';
import assert from 'node:assert/strict';
import {
	DEFAULT_READER_SETTINGS,
	clampNumber,
	loadReaderSettings,
	saveReaderSettings,
	buildReaderFilterCss,
} from '../../src/utils/readerSettings.ts';
import { installMockLocalStorage } from '../helpers/storage.mock.ts';

test('readerSettings utilities', async (t) => {
	await t.test('clampNumber bounds values and falls back on NaN/Infinity', () => {
		assert.equal(clampNumber(50, 60, 115, 100), 60);
		assert.equal(clampNumber(150, 60, 115, 100), 115);
		assert.equal(clampNumber(95, 60, 115, 100), 95);
		assert.equal(clampNumber(Number.NaN, 60, 115, 100), 100);
	});

	await t.test('loadReaderSettings & saveReaderSettings persist and sanitize invalid values', () => {
		const storage = installMockLocalStorage();
		try {
			assert.deepEqual(loadReaderSettings(), DEFAULT_READER_SETTINGS);

			saveReaderSettings({
				readingMode: 'paged',
				eyeFilter: 'sepia',
				brightness: 85,
				imageWidthPercent: 80,
				autoScrollSpeed: 4,
				danmakuEnabled: false,
			});

			assert.deepEqual(loadReaderSettings(), {
				readingMode: 'paged',
				eyeFilter: 'sepia',
				brightness: 85,
				imageWidthPercent: 80,
				autoScrollSpeed: 4,
				danmakuEnabled: false,
			});

			// Corrupted / out-of-range values fall back safely
			localStorage.setItem(
				'storyverse_reader_settings_v1',
				JSON.stringify({
					readingMode: 'invalid',
					eyeFilter: 'neon',
					brightness: 999,
					imageWidthPercent: 10,
					autoScrollSpeed: -5,
					danmakuEnabled: 'yes',
				}),
			);
			assert.deepEqual(loadReaderSettings(), {
				readingMode: 'vertical',
				eyeFilter: 'none',
				brightness: 115,
				imageWidthPercent: 60,
				autoScrollSpeed: 0.25,
				danmakuEnabled: true,
			});
		} finally {
			storage.restore();
		}
	});

	await t.test('buildReaderFilterCss generates expected CSS filter strings', () => {
		assert.equal(buildReaderFilterCss(DEFAULT_READER_SETTINGS), 'brightness(1.00)');
		assert.match(
			buildReaderFilterCss({ ...DEFAULT_READER_SETTINGS, eyeFilter: 'warm', brightness: 90 }),
			/^brightness\(0\.90\) sepia\(18%\)/,
		);
		assert.match(
			buildReaderFilterCss({ ...DEFAULT_READER_SETTINGS, eyeFilter: 'sepia', brightness: 95 }),
			/^brightness\(0\.95\) sepia\(38%\)/,
		);
		assert.match(
			buildReaderFilterCss({ ...DEFAULT_READER_SETTINGS, eyeFilter: 'night', brightness: 110 }),
			/^brightness\(0\.84\) contrast\(92%\)/,
		);
	});
});
