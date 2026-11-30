const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loader, response } = require('../helpers/load.helper');
const { callback } = require('../helpers/payment.helper');
const { paymentDatabase } = require('../mocks/paymentDatabase.mock');

for (const failure of ['failUpdate', 'failInsert']) test(`recharge rolls back transaction and balance on ${failure}`, async (t) => {
	const database = paymentDatabase({ [failure]: true });
	const load = loader(database.mocks);
	const db = load('db/connection.js');
	await db.connectDB();
	t.after(() => db.closeDB());
	const res = response();
	await load('controllers/paymentController.js').vnpayReturn({ body: callback() }, res);
	assert.equal(res.statusCode, 500);
	assert.equal(res.body.status, 'error');
	assert.equal(database.state.user.coinBalance, 0);
	assert.equal(database.state.transaction, null);
	assert.deepEqual(database.events.slice(-2), ['rollback', 'release']);
});
test('notification failure after recharge commit does not turn payment into failure', async (t) => {
	const database = paymentDatabase();
	const load = loader({ ...database.mocks, 'models/notificationModel.js': { create: async () => { throw new Error('notification unavailable'); } } });
	const db = load('db/connection.js');
	await db.connectDB();
	t.after(() => db.closeDB());
	const res = response();
	await load('controllers/paymentController.js').vnpayReturn({ body: callback() }, res);
	assert.equal(res.body.status, 'success');
	assert.equal(database.state.user.coinBalance, 550);
	assert.equal(database.state.transaction.status, 'SUCCESS');
});
