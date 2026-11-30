const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loader, response } = require('../helpers/load.helper');
const { callback } = require('../helpers/payment.helper');

test('BUG-RACE-01 simultaneous recharge callbacks must credit only once (mock schedule)', async () => {
	let reads = 0;
	let credits = 0;
	let writes = 0;
	let release;
	const barrier = new Promise((resolve) => {
		release = resolve;
	});
	const controller = loader({
		'models/paymentModel.js': {
			getTransactionByCode: async () => {
				if (++reads === 2) release();
				await barrier;
				return null;
			},
			createTransactionRaw: async () => {
				if (++writes === 2)
					throw Object.assign(new Error('duplicate'), { code: 'ER_DUP_ENTRY' });
			},
		},
		'services/rewardService.js': {
			addExpService: async () => {
				credits++;
				return { coinBalance: credits * 550 };
			},
		},
		'models/notificationModel.js': { create: async () => {} },
	})('controllers/paymentController.js');
	const results = [response(), response()];
	await Promise.all(results.map((res) => controller.vnpayReturn({ body: callback() }, res)));
	assert.equal(reads, 2);
	assert.equal(
		credits,
		1,
		'Hai callback đã gọi cộng xu trước khi unique transaction từ chối bản ghi thứ hai',
	);
});
