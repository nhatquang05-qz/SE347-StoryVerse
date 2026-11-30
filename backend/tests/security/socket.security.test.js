const { test } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { once } = require('node:events');
const { loader } = require('../helpers/load.helper');
const { ports } = require('../helpers/safety.helper');

test('BUG-SOCKET-01 Socket.IO must reject anonymous namespace connection', async (t) => {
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
		body: '40',
		signal: AbortSignal.timeout(3000),
	}).then((res) => res.text());
	const packet = await fetch(`${base}&sid=${sid}`, { signal: AbortSignal.timeout(3000) }).then(
		(res) => res.text(),
	);
	assert.match(packet, /^44/, `Anonymous CONNECT được chấp nhận: ${packet}`);
});
