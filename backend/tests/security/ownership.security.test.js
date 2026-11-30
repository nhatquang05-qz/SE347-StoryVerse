const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loader, response } = require('../helpers/load.helper');
const { sqlMock } = require('../mocks/sql.mock');

test('cancel payment denies other owner before stock release', async () => {
	const conn = sqlMock([
		{
			match: /FOR UPDATE/,
			params: [42],
			rows: [{ userId: 99, status: 'PENDING', paymentMethod: 'VNPAY' }],
		},
	]);
	const controller = loader({
		'db/connection.js': { withTransaction: async (work) => work(conn) },
		'services/inventoryService.js': {},
	})('controllers/orderController.js');
	const res = response();
	await controller.cancelPendingPayment({ userId: 7, params: { id: '42' }, body: {} }, res);
	assert.equal(res.statusCode, 403);
	conn.done();
});
test('notification mark-read scopes SQL to authenticated owner', async () => {
	const conn = sqlMock([{ match: /WHERE id = \? AND userId = \?$/, params: [42, 7] }]);
	await loader({ 'db/connection.js': { getConnection: () => conn } })(
		'models/notificationModel.js',
	).markAsRead(42, 7);
	conn.done();
});
test('BUG-IDOR-01 complaint lookup must not disclose another owner data', async () => {
	const controller = loader({
		'models/complaintModel.js': {
			getComplaintByOrderRaw: async () => ({
				id: 1,
				userId: 99,
				description: 'private complaint',
			}),
		},
	})('controllers/complaintController.js');
	const res = response();
	await controller.getComplaintByOrder({ userId: 7, params: { orderId: 42 } }, res);
	assert.ok(
		[403, 404].includes(res.statusCode),
		`Đã trả HTTP ${res.statusCode} với dữ liệu user 99`,
	);
});
