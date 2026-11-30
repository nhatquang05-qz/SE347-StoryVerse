const { test } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const jwt = require('jsonwebtoken');
const { loader } = require('../helpers/load.helper');
const { serve } = require('../helpers/http.helper');
const config = require('../fixtures/config.fixture');

async function api(t, overrides = {}) {
	const load = loader(overrides);
	const app = express();
	app.use(express.json());
	for (const [mount, file] of [
		['auth', 'auth'],
		['orders', 'order'],
		['payment', 'payment'],
		['inventory', 'inventory'],
		['reports', 'report'],
	]) {
		app.use(`/api/${mount}`, load(`routes/${file}Routes.js`));
	}
	return serve(t, app);
}
const token = () => jwt.sign({ id: 7 }, config.JWT_SECRET, { expiresIn: '1h' });

test('protected real routes reject anonymous requests', async (t) => {
	const request = await api(t);
	for (const [url, method] of [
		['/orders', 'POST'],
		['/orders/my-orders', 'GET'],
		['/inventory', 'GET'],
		['/payment/create_payment_url', 'POST'],
	]) {
		assert.equal(
			(await request('/api' + url, { method, body: method === 'POST' ? {} : undefined }))
				.status,
			401,
		);
	}
});
for (const [name, value] of [
	['invalid', 'invalid'],
	['expired', jwt.sign({ id: 7, exp: 1 }, config.JWT_SECRET)],
	['wrong signature', jwt.sign({ id: 7 }, 'wrong-secret')],
	['missing id', jwt.sign({ email: 'reader@example.test' }, config.JWT_SECRET)],
])
	test(`JWT ${name} rejected through real order route`, async (t) => {
		const request = await api(t);
		assert.equal((await request('/api/orders/my-orders', { token: value })).status, 403);
	});
test('non-admin denied inventory access using persisted identity', async (t) => {
	const request = await api(t, {
		'db/connection.js': {
			getConnection: () => ({
				execute: async (sql, params) => {
					assert.match(sql, /WHERE id = \?/);
					assert.deepEqual(params, [7]);
					return [[{ email: 'reader@example.test' }]];
				},
			}),
		},
	});
	const res = await request('/api/inventory', { token: token() });
	assert.equal(res.status, 403);
	assert.match(res.body.error, /Admin role/);
});
test('auth API missing fields, wrong credentials, unknown route', async (t) => {
	const request = await api(t, { 'models/userModel.js': { findUserByEmail: async () => null } });
	assert.equal((await request('/api/auth/register', { method: 'POST', body: {} })).status, 400);
	const login = await request('/api/auth/login', {
		method: 'POST',
		body: { email: 'nobody@example.test', password: 'wrong' },
	});
	assert.equal(login.status, 401);
	assert.equal(typeof login.body.error, 'string');
	assert.equal((await request('/api/not-found')).status, 404);
});
test('order API rejects empty cart', async (t) => {
	const request = await api(t);
	assert.deepEqual(
		await request('/api/orders', { method: 'POST', token: token(), body: { items: [] } }).then(
			({ status, body }) => ({ status, body }),
		),
		{ status: 400, body: { message: 'Giỏ hàng trống' } },
	);
});
test('order lookup binds owner and returns 404 for foreign object', async (t) => {
	const request = await api(t, {
		'db/connection.js': {
			getConnection: () => ({
				execute: async (sql, params) => {
					assert.match(sql, /o.id = \? AND o.userId = \?/);
					assert.deepEqual(params, ['99', 7]);
					return [[]];
				},
			}),
		},
	});
	assert.equal((await request('/api/orders/99', { token: token() })).status, 404);
});
test('BUG-ROUTE-01 order create alias must require authentication', async (t) => {
	const request = await api(t);
	assert.equal((await request('/api/orders/create', { method: 'POST', body: {} })).status, 401);
});
test('BUG-ROLE-01 ordinary member must not read moderation reports', async (t) => {
	const request = await api(t, {
		'db/connection.js': { getConnection: () => ({ query: async () => [[]], execute: async () => [[{ email: 'reader@example.test' }]] }) },
	});
	assert.equal((await request('/api/reports/pending', { token: token() })).status, 403);
});
