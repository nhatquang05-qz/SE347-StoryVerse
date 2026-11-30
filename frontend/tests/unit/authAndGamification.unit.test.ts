import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
	DEFAULT_LEVEL_COLOR,
	LEVEL_SYSTEMS,
	dailyRewardsData,
	ensureUserDataTypes,
	getEquivalentLevelTitle,
	getLevelColor,
	getTextColorForBackground,
} from '../../src/utils/authUtils.ts';
import {
	getNotificationToastType,
	getPostLoginRedirectPath,
	isAdminUser,
	shouldRedirectAuthenticatedFromAuthPage,
} from '../../src/utils/authDecisionUtils.ts';
import { validRawUserFixture } from '../fixtures/users.fixture.ts';

describe('authUtils & gamification', () => {
	describe('getLevelColor', () => {
		it('returns mapped hex color for exact, intermediate, high, and low levels', () => {
			assert.equal(getLevelColor(0), DEFAULT_LEVEL_COLOR);
			assert.equal(getLevelColor(1), '#95a5a6');
			assert.equal(getLevelColor(10), '#0984e3');
			assert.equal(getLevelColor(20), '#f1c40f');
			assert.equal(getLevelColor(99), '#f1c40f');
		});
	});

	describe('getTextColorForBackground', () => {
		it('picks dark text for bright backgrounds and white text for dark backgrounds', () => {
			assert.equal(getTextColorForBackground('#ffffff'), '#333333');
			assert.equal(getTextColorForBackground('#f1c40f'), '#333333');
			assert.equal(getTextColorForBackground('#0c2461'), '#FFFFFF');
			assert.equal(getTextColorForBackground('#000000'), '#FFFFFF');
		});
	});

	describe('getEquivalentLevelTitle', () => {
		it('maps user level across all 6 configured level systems and falls back for unknown key', () => {
			assert.equal(LEVEL_SYSTEMS.length, 6);
			assert.equal(getEquivalentLevelTitle(0, 'Bình Thường'), 'Cấp 0');
			assert.equal(getEquivalentLevelTitle(25, 'Bình Thường'), 'Cấp 15+');
			assert.equal(getEquivalentLevelTitle(4, 'Tu Tiên'), 'Kim Đan');
			assert.equal(getEquivalentLevelTitle(15, 'Tu Tiên'), 'Tiên Nhân');
			assert.equal(getEquivalentLevelTitle(9, 'Game'), 'Kim Cương');
			assert.equal(getEquivalentLevelTitle(15, 'Ma Vương'), 'Hắc Ma Vạn Tôn');
			assert.equal(getEquivalentLevelTitle(9, 'Pháp Sư'), 'Đại Pháp Sư');
			assert.equal(getEquivalentLevelTitle(15, 'Tinh Không'), 'Vũ Trụ Chi Chủ');
			assert.equal(getEquivalentLevelTitle(3, 'NonExistentSystem'), 'Cấp 3');
		});
	});

	describe('ensureUserDataTypes', () => {
		it('normalizes stringified fields, JSON addresses, and numeric types', () => {
			const normalized = ensureUserDataTypes(validRawUserFixture);
			assert.equal(normalized.id, '42');
			assert.equal(normalized.coinBalance, 250);
			assert.equal(normalized.consecutiveLoginDays, 3);
			assert.equal(normalized.level, 5);
			assert.equal(normalized.exp, 62.5);
			assert.equal(Array.isArray(normalized.addresses), true);
			assert.equal(normalized.addresses.length, 1);
			assert.equal(normalized.addresses[0].city, 'TP.HCM');
		});

		it('returns safe default user object when input is null or undefined', () => {
			const fallback = ensureUserDataTypes(null);
			assert.equal(fallback.id, '');
			assert.equal(fallback.level, 1);
			assert.equal(fallback.exp, 0);
			assert.equal(fallback.coinBalance, 0);
			assert.deepEqual(fallback.addresses, []);
		});

		it('clamps EXP to 0..100, floors invalid level to 1, and handles malformed addresses JSON', () => {
			const normalized = ensureUserDataTypes({
				id: 7,
				exp: '250',
				level: '-5',
				coinBalance: 'not-a-number',
				addresses: '{bad-json',
			});
			assert.equal(normalized.exp, 100);
			assert.equal(normalized.level, 1);
			assert.equal(normalized.coinBalance, 0);
			assert.deepEqual(normalized.addresses, []);

			const negativeExp = ensureUserDataTypes({ exp: -20 });
			assert.equal(negativeExp.exp, 0);
		});
	});

	describe('dailyRewardsData', () => {
		it('defines 7 consecutive daily rewards with increasing coin amounts', () => {
			assert.equal(dailyRewardsData.length, 7);
			assert.deepEqual(
				dailyRewardsData.map((r) => r.day),
				[1, 2, 3, 4, 5, 6, 7],
			);
			for (let i = 1; i < dailyRewardsData.length; i++) {
				assert.ok(dailyRewardsData[i].amount > dailyRewardsData[i - 1].amount);
			}
		});
	});

	describe('authDecisionUtils', () => {
		it('authorizes admin strictly by role rather than hardcoded email (FE-SEC-002 regression)', () => {
			assert.equal(isAdminUser({ role: 'admin' }), true);
			assert.equal(isAdminUser({ role: 'ADMIN' }), true);
			assert.equal(isAdminUser({ role: 'user' }), false);
			assert.equal(
				isAdminUser({ email: 'admin@123', role: 'user' } as { role?: string }),
				false,
			);
			assert.equal(isAdminUser(null), false);
			assert.equal(isAdminUser(undefined), false);
		});

		it('redirects admin users to /admin and regular users to /christmas-event or /', () => {
			assert.equal(getPostLoginRedirectPath({ role: 'admin' }, '/'), '/admin');
			assert.equal(
				getPostLoginRedirectPath({ role: 'user' }, '/christmas-event'),
				'/christmas-event',
			);
			assert.equal(getPostLoginRedirectPath({ role: 'user' }, '/evil.com'), '/');
			assert.equal(getPostLoginRedirectPath(null, '/christmas-event'), '/christmas-event');
		});

		it('redirects authenticated users away from guest-only auth pages once login popup closes', () => {
			assert.equal(shouldRedirectAuthenticatedFromAuthPage(null, false), false);
			assert.equal(shouldRedirectAuthenticatedFromAuthPage(undefined, false), false);
			assert.equal(shouldRedirectAuthenticatedFromAuthPage({ role: 'user' }, true), false);
			assert.equal(shouldRedirectAuthenticatedFromAuthPage({ role: 'user' }, false), true);
			assert.equal(shouldRedirectAuthenticatedFromAuthPage({ role: 'admin' }, false), true);
		});

		it('maps notification categories to toast severities', () => {
			assert.equal(getNotificationToastType('ORDER'), 'success');
			assert.equal(getNotificationToastType('RECHARGE'), 'success');
			assert.equal(getNotificationToastType('SYSTEM'), 'warning');
			assert.equal(getNotificationToastType('COMMUNITY'), 'info');
			assert.equal(getNotificationToastType('COMIC'), 'info');
		});
	});
});
