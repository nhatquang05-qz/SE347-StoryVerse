const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loader } = require('../helpers/load.helper');

for (const data of [
	{ amount: -1, source: 'reading' },
	{ amount: 1, source: 'unknown' },
	{ amount: 1, source: 'recharge', coinIncrease: -1 },
])
	test(`reward rejects invalid input ${JSON.stringify(data)}`, async () => {
		await assert.rejects(loader()('services/rewardService.js').addExpService(7, data), {
			status: 400,
		});
	});
test('reading reward calculates EXP and preserves balance', async () => {
	let saved;
	const service = loader({
		'models/userModel.js': {
			findUserById: async () => ({ level: 1, exp: 99, coinBalance: 10 }),
			updateUserBalanceAndExpRaw: async (...args) => {
				saved = args;
			},
		},
	})('services/rewardService.js');
	assert.deepEqual(await service.addExpService(7, { amount: 20, source: 'reading' }), {
		level: 2,
		exp: 0,
		coinBalance: 10,
		levelUpOccurred: true,
	});
	assert.deepEqual(saved, [7, 10, 2, 0]);
});
test('daily reward rejects duplicate claim at fixed clock', async (t) => {
	t.mock.timers.enable({ apis: ['Date'], now: new Date('2030-01-02T12:00:00Z') });
	const events = [];
	const service = loader({
		'db/connection.js': {
			getConnection: () => ({
				beginTransaction: async () => {},
				rollback: async () => {
					events.push('rollback');
				},
			}),
		},
		'models/rewardModel.js': {
			getUserForRewardRaw: async () => ({
				lastDailyLogin: '2030-01-02T00:00:00Z',
				consecutiveLoginDays: 1,
				coinBalance: 10,
			}),
		},
	})('services/rewardService.js');
	await assert.rejects(service.claimRewardService(7), { status: 400 });
	assert.ok(events.includes('rollback'));
});
test('wishlist adds only existing comic and scopes owner', async () => {
	let saved;
	const service = loader({
		'models/userModel.js': {
			findWishlistEntry: async () => null,
			checkComicExists: async () => true,
			toggleWishlistAdd: async (...args) => {
				saved = args;
			},
		},
	})('services/userService.js');
	assert.equal((await service.toggleWishlistService(7, 2)).isAdded, true);
	assert.deepEqual(saved, [7, 2]);
});
