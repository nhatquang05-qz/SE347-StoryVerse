const { test } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { once } = require('node:events');
const { loader } = require('../helpers/load.helper');
const { ports } = require('../helpers/safety.helper');
const jwt = require('jsonwebtoken');
const config = require('../fixtures/config.fixture');

async function connect(t, auth = {}) {
	const server = http.createServer();
	const io = loader()('utils/socket.js').init(server);
	server.listen(0, '127.0.0.1');
	await once(server, 'listening');
	const port = server.address().port;
	ports.add(port);
	t.after(async () => {
		await new Promise((resolve) => io.close(resolve));
		ports.delete(port);
		assert.equal(server.listening, false);
	});
	const base = `http://127.0.0.1:${port}/socket.io/?EIO=4&transport=polling`;
	const handshake = await fetch(base, { signal: AbortSignal.timeout(3000) }).then((res) =>
		res.text(),
	);
	assert.equal(handshake[0], '0');
	const { sid } = JSON.parse(handshake.slice(1));
	await fetch(`${base}&sid=${sid}`, {
		method: 'POST',
		body: '40' + JSON.stringify(auth),
		signal: AbortSignal.timeout(3000),
	}).then((res) => res.text());
	const packet = await fetch(`${base}&sid=${sid}`, { signal: AbortSignal.timeout(3000) }).then(
		(res) => res.text(),
	);
	return { packet, io, async join(room) {
		await fetch(`${base}&sid=${sid}`, { method: 'POST', body: '421' + JSON.stringify(['join_room', room]), signal: AbortSignal.timeout(3000) }).then((res) => res.text());
		const reply = await fetch(`${base}&sid=${sid}`, { signal: AbortSignal.timeout(3000) }).then((res) => res.text());
		assert.match(reply, /^431/);
		return JSON.parse(reply.slice(3))[0];
	} };
}

// BUG-SOCKET-01 ban đầu là false positive: API chat đọc công khai, guest được vào global.
// Regression thật là không được tự chọn phòng cá nhân/ngẫu nhiên.
test('SOCKET-02 guest can read global chat but cannot join private rooms', async (t) => {
	const client = await connect(t);
	assert.match(client.packet, /^40/);
	assert.equal((await client.join('global')).joined, true);
	assert.equal(client.io.sockets.adapter.rooms.has('global'), true);
	assert.equal(typeof (await client.join('user_99')).error, 'string');
	assert.equal(client.io.sockets.adapter.rooms.has('user_99'), false);
	assert.equal(typeof (await client.join('admin')).error, 'string');
});
test('socket rejects invalid supplied JWT', async (t) => {
	const client = await connect(t, { token: 'invalid' });
	assert.match(client.packet, /^44/);
});
test('socket validates personal room against JWT identity', async (t) => {
	const client = await connect(t, { token: jwt.sign({ id: 7 }, config.JWT_SECRET) });
	assert.match(client.packet, /^40/);
	assert.equal((await client.join('user_7')).joined, true);
	assert.equal(typeof (await client.join('user_99')).error, 'string');
	assert.equal(client.io.sockets.adapter.rooms.has('user_99'), false);
});
