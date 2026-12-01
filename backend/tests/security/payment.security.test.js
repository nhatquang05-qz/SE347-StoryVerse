const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loader, response } = require('../helpers/load.helper');
const { sign, callback } = require('../helpers/payment.helper');
const { paymentDatabase } = require('../mocks/paymentDatabase.mock');

test('VNPay recharge uses server price and independently verifiable signature', async () => {
	const controller = loader({
		'models/packModel.js': {
			getPackById: async (id) =>
				id === 1 ? { id: 1, coins: 500, price: '20000.00', bonus: 50, isActive: 1 } : null,
		},
	})('controllers/paymentController.js');
	const res = response();
	await controller.createPaymentUrl(
		{
			userId: 7,
			body: { paymentType: 'RECHARGE', packId: 1, amount: 1 },
			headers: {},
			connection: { remoteAddress: '127.0.0.1' },
		},
		res,
	);
	assert.equal(res.statusCode, 200);
	const params = Object.fromEntries(new URL(res.body.paymentUrl).searchParams);
	const hash = params.vnp_SecureHash;
	delete params.vnp_SecureHash;
	assert.equal(params.vnp_Amount, '2000000');
	assert.equal(params.vnp_CurrCode, 'VND');
	assert.equal(hash, sign(params));
});
test('VNPay recharge supports dynamic admin-created packs and rejects inactive packs', async () => {
	const controller = loader({
		'models/packModel.js': {
			getPackById: async (id) => {
				if (id === 10) return { id: 10, coins: 20000, price: '500000.00', bonus: 1200, isActive: 1 };
				if (id === 11) return { id: 11, coins: 50000, price: '1000000.00', bonus: 5000, isActive: 0 };
				return null;
			},
		},
	})('controllers/paymentController.js');

	const activeRes = response();
	await controller.createPaymentUrl(
		{
			userId: 7,
			body: { paymentType: 'RECHARGE', packId: 10 },
			headers: {},
			connection: { remoteAddress: '127.0.0.1' },
		},
		activeRes,
	);
	assert.equal(activeRes.statusCode, 200);
	const params = Object.fromEntries(new URL(activeRes.body.paymentUrl).searchParams);
	assert.equal(params.vnp_Amount, '50000000');

	const inactiveRes = response();
	await controller.createPaymentUrl(
		{
			userId: 7,
			body: { paymentType: 'RECHARGE', packId: 11 },
			headers: {},
			connection: { remoteAddress: '127.0.0.1' },
		},
		inactiveRes,
	);
	assert.equal(inactiveRes.statusCode, 400);
});
for (const patch of [{ vnp_SecureHash: 'invalid' }, { vnp_Amount: '100' }])
	test(`VNPay rejects tampering ${JSON.stringify(patch)}`, async () => {
		const controller = loader({ 'models/paymentModel.js': {} })(
			'controllers/paymentController.js',
		);
		const res = response();
		await controller.vnpayReturn({ body: { ...callback(), ...patch } }, res);
		assert.equal(res.body.status, 'error');
		assert.match(res.body.message, /Chữ ký/);
	});
test('VNPay repeated successful transaction does not credit again', async (t) => {
	const database = paymentDatabase({ transaction: { status: 'SUCCESS', type: 'RECHARGE', userId: 7, orderId: 1, amount: 20000 } });
	const load = loader(database.mocks);
	const db = load('db/connection.js');
	await db.connectDB();
	t.after(() => db.closeDB());
	const controller = load('controllers/paymentController.js');
	const res = response();
	await controller.vnpayReturn({ body: callback() }, res);
	assert.equal(res.body.status, 'success');
	assert.equal(database.events.includes('credit'), false);
});
test('BUG-PAY-01 signed callback with wrong amount must not credit coins', async () => {
	let credits = 0;
	const controller = loader({
		'models/packModel.js': {
			getPackById: async (id) =>
				id === 1 ? { id: 1, coins: 500, price: '20000.00', bonus: 50, isActive: 1 } : null,
		},
		'models/paymentModel.js': {
			getTransactionByCode: async () => null,
			createTransactionRaw: async () => {},
		},
		'services/paymentService.js': {
			processRecharge: async () => {
				credits++;
				return { coinBalance: 550 };
			},
		},
		'models/notificationModel.js': { create: async () => {} },
	})('controllers/paymentController.js');
	const res = response();
	await controller.vnpayReturn({ body: callback({ vnp_Amount: '100' }) }, res);
	assert.equal(credits, 0, 'Gói 20.000đ được cộng xu với callback 1đ');
	assert.equal(res.body.status, 'error');
});
