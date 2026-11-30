import { afterEach, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
	calculateBanDurationMinutes,
	formatRemainingTime,
	getBanInfo,
	setBanInfo,
} from '../../src/utils/chatBanUtils.ts';
import { installMockLocalStorage } from '../helpers/storage.mock.ts';
import { installMockClock } from '../helpers/clock.helper.ts';

describe('chatBanUtils', () => {
	let storageMock: ReturnType<typeof installMockLocalStorage>;
	let clockMock: ReturnType<typeof installMockClock>;

	beforeEach(() => {
		storageMock = installMockLocalStorage();
		clockMock = installMockClock(Date.parse('2026-05-20T10:00:00.000Z'));
	});

	afterEach(() => {
		clockMock.restore();
		storageMock.restore();
	});

	describe('calculateBanDurationMinutes', () => {
		it('returns 0 for non-positive or warning-only violation counts', () => {
			assert.equal(calculateBanDurationMinutes(0), 0);
			assert.equal(calculateBanDurationMinutes(-2), 0);
			assert.equal(calculateBanDurationMinutes(1), 0);
			assert.equal(calculateBanDurationMinutes(3), 0);
		});

		it('escalates ban durations at threshold violations and clamps beyond table length', () => {
			assert.equal(calculateBanDurationMinutes(4), 5);
			assert.equal(calculateBanDurationMinutes(7), 15);
			assert.equal(calculateBanDurationMinutes(10), 30);
			assert.equal(calculateBanDurationMinutes(13), 60);
			assert.equal(calculateBanDurationMinutes(25), 600);
			assert.equal(calculateBanDurationMinutes(999), 0);
		});
	});

	describe('formatRemainingTime', () => {
		it('returns null for null or expired timestamps', () => {
			assert.equal(formatRemainingTime(null), null);
			assert.equal(formatRemainingTime(Date.now()), null);
			assert.equal(formatRemainingTime(Date.now() - 5000), null);
		});

		it('formats remaining duration as HH:MM:SS', () => {
			const expiry = Date.now() + (2 * 3600 + 5 * 60 + 9) * 1000;
			assert.equal(formatRemainingTime(expiry), '02:05:09');
		});
	});

	describe('getBanInfo & setBanInfo', () => {
		it('returns default ban info when storage has no entry for the user', () => {
			const info = getBanInfo('user-1');
			assert.equal(info.violations, 0);
			assert.equal(info.banExpiry, null);
			assert.match(info.date, /^\d{4}-\d{2}-\d{2}$/);
		});

		it('persists and retrieves active ban info for today', () => {
			const today = getBanInfo('user-1').date;
			const expiry = Date.now() + 300_000;
			setBanInfo('user-1', { date: today, violations: 4, banExpiry: expiry });

			const loaded = getBanInfo('user-1');
			assert.deepEqual(loaded, { date: today, violations: 4, banExpiry: expiry });
		});

		it('clears expired banExpiry while keeping today violation count', () => {
			const today = getBanInfo('user-2').date;
			setBanInfo('user-2', { date: today, violations: 4, banExpiry: Date.now() - 1000 });

			const loaded = getBanInfo('user-2');
			assert.deepEqual(loaded, { date: today, violations: 4, banExpiry: null });
		});

		it('resets daily violations on a new date while preserving still-active banExpiry', () => {
			const futureExpiry = Date.now() + 600_000;
			setBanInfo('user-3', {
				date: '2020-01-01',
				violations: 10,
				banExpiry: futureExpiry,
			});

			const loaded = getBanInfo('user-3');
			assert.equal(loaded.violations, 0);
			assert.equal(loaded.banExpiry, futureExpiry);
		});

		it('recovers gracefully from corrupted JSON in localStorage', () => {
			storageMock.storage.setItem('chat_ban_info', '{invalid-json');
			const info = getBanInfo('user-4');
			assert.equal(info.violations, 0);
			assert.equal(info.banExpiry, null);
		});
	});
});
