const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loader, response } = require('../helpers/load.helper');

test('AUDIT-MED-01 adminUpdateStatus rejects invalid status values before touching DB', async () => {
	let updated = false;
	const controller = loader({
		'models/orderModel.js': {
			updateOrderStatusRaw: async () => {
				updated = true;
			},
		},
	})('controllers/orderController.js');

	for (const badStatus of ['', null, undefined, 'HACKED', 'pending']) {
		const res = response();
		await controller.adminUpdateStatus({ params: { id: '5' }, body: { status: badStatus }, userId: 1 }, res);
		assert.equal(res.statusCode, 400);
	}
	assert.equal(updated, false);
});

test('AUDIT-MED-01 adminUpdateStatus blocks transitions out of terminal order states', async () => {
	for (const terminalStatus of ['CANCELLED', 'PAYMENT_FAILED', 'COMPLETED']) {
		let updated = false;
		const controller = loader({
			'db/connection.js': {
				getConnection: () => ({
					execute: async (sql) => {
						if (sql.includes('SELECT status FROM orders')) return [[{ status: terminalStatus }]];
						return [[]];
					},
				}),
				withTransaction: async (fn) =>
					fn({
						execute: async () => [[{ status: terminalStatus }]],
					}),
			},
			'models/orderModel.js': {
				updateOrderStatusRaw: async () => {
					updated = true;
				},
			},
		})('controllers/orderController.js');

		const res = response();
		await controller.adminUpdateStatus({ params: { id: '5' }, body: { status: 'SHIPPING' }, userId: 1 }, res);
		assert.equal(res.statusCode, 400);
		assert.equal(updated, false);
	}
});

test('AUDIT-MED-01 adminUpdateStatus allows valid non-terminal status update', async () => {
	let updatedTo = null;
	const controller = loader({
		'db/connection.js': {
			getConnection: () => ({
				execute: async (sql) => {
					if (sql.includes('SELECT status FROM orders')) return [[{ status: 'PENDING' }]];
					return [[]];
				},
			}),
		},
		'models/orderModel.js': {
			updateOrderStatusRaw: async (_id, status) => {
				updatedTo = status;
			},
		},
	})('controllers/orderController.js');

	const res = response();
	await controller.adminUpdateStatus({ params: { id: '5' }, body: { status: 'SHIPPING' }, userId: 1 }, res);
	assert.equal(res.statusCode, 200);
	assert.equal(updatedTo, 'SHIPPING');
});
