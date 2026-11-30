const { test } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const { loader } = require('../helpers/load.helper');
const { serve } = require('../helpers/http.helper');

test('real app middleware strips nested body XSS and sets security headers', async (t) => {
	const routes = express.Router();
	routes.post('/echo', (req, res) => res.json(req.body));
	const app = loader({
		'routes/index.js': routes,
		'routes/packRoutess.js': express.Router(),
		'routes/voucherRoutes.js': express.Router(),
	})('app.js');
	const request = await serve(t, app);
	const res = await request('/api/echo', {
		method: 'POST',
		body: { nested: [{ text: '<script>alert(1)</script><b>Chào</b>' }] },
	});
	assert.equal(res.status, 200);
	assert.deepEqual(res.body, { nested: [{ text: 'Chào' }] });
	assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
});
test('default loader blocks database, email and provider access', async () => {
	const load = loader();
	assert.throws(() => load('db/connection.js').getConnection(), /TEST SAFETY/);
	await assert.rejects(
		load('services/flashSaleAdminService.js').mutate(1, 'stop'),
		/TEST SAFETY/,
	);
});
