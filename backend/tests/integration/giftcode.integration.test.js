const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loader, response } = require('../helpers/load.helper');

for (const [name, gift, used, status] of [
	['missing', null, false, 404],
	['inactive', { isActive: 0 }, false, 404],
	['expired', { isActive: 1, expiryDate: '2000-01-01' }, false, 400],
	['exhausted', { isActive: 1, usageLimit: 1, usedCount: 1 }, false, 400],
	['duplicate redemption', { id: 1, isActive: 1 }, true, 400],
	['valid', { id: 1, isActive: 1, coinReward: 10, expReward: 5 }, false, 200],
])
	test(`giftcode ${name} has correct transaction lifecycle`, async () => {
		const events = [];
		const conn = Object.fromEntries(
			['beginTransaction', 'commit', 'rollback', 'end'].map((method) => [
				method,
				async () => {
					events.push(method);
				},
			]),
		);
		const controller = loader({
			'mysql2/promise': { createConnection: async () => conn },
			'models/giftcodeModel.js': {
				findByCode: async (code, connection, locked) => {
					assert.equal(code, 'GIFT');
					assert.equal(connection, conn);
					assert.equal(locked, true);
					return gift;
				},
				checkUsage: async () => used,
				updateUserRewards: async (id, coin, exp) => {
					events.push('reward');
					assert.deepEqual([id, coin, exp], [7, 10, 5]);
					return { coinBalance: 20 };
				},
				recordUsage: async () => {
					events.push('usage');
				},
				incrementUsedCount: async () => {
					events.push('count');
				},
			},
		})('controllers/giftCodeController.js');
		const res = response();
		await controller.redeemGiftCode({ userId: 7, body: { code: ' GIFT ' } }, res);
		assert.equal(res.statusCode, status);
		assert.deepEqual(
			events,
			status === 200
				? ['beginTransaction', 'reward', 'usage', 'count', 'commit', 'end']
				: ['beginTransaction', 'rollback', 'end'],
		);
	});
