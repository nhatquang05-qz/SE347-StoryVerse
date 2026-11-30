const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loader, response } = require('../helpers/load.helper');
const { callback } = require('../helpers/payment.helper');
const { paymentDatabase } = require('../mocks/paymentDatabase.mock');

test('BUG-RACE-01 simultaneous recharge callbacks must credit only once (mock schedule)', async (t) => {
 const database = paymentDatabase();
 let notifications = 0;
 const load = loader({ ...database.mocks, 'models/notificationModel.js': { create: async () => { notifications++; } } });
 const db = load('db/connection.js');
 await db.connectDB();
 t.after(() => db.closeDB());
 const controller = load('controllers/paymentController.js');
 const results = [response(), response()];
 await Promise.all(results.map((res) => controller.vnpayReturn({ body: callback() }, res)));
 assert.deepEqual(results.map((res) => res.body.status), ['success', 'success']);
 assert.equal(database.events.filter((event) => event === 'lock').length, 2);
 assert.equal(database.events.filter((event) => event === 'credit').length, 1);
 assert.equal(database.events.filter((event) => event === 'insert').length, 1);
 assert.equal(database.events.filter((event) => event === 'release').length, 2);
 assert.equal(database.state.user.coinBalance, 550);
 assert.equal(notifications, 1);
});
