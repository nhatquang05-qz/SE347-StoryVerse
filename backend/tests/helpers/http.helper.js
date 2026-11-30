const http = require('node:http');
const { once } = require('node:events');
const { ports } = require('./safety.helper');

async function serve(t, app) {
	const server = http.createServer(app);
	server.listen(0, '127.0.0.1');
	await once(server, 'listening');
	const port = server.address().port;
	ports.add(port);
	t.after(async () => {
		server.closeAllConnections();
		await new Promise((resolve, reject) =>
			server.close((err) => (err ? reject(err) : resolve())),
		);
		ports.delete(port);
	});
	const base = `http://127.0.0.1:${server.address().port}`;
	return async (url, { method = 'GET', body, token } = {}) => {
		const result = await fetch(base + url, {
			method,
			headers: {
				'Content-Type': 'application/json',
				...(token ? { Authorization: `Bearer ${token}` } : {}),
			},
			body: body === undefined ? undefined : JSON.stringify(body),
			signal: AbortSignal.timeout(3000),
		});
		const text = await result.text();
		let data;
		try {
			data = JSON.parse(text);
		} catch {
			data = text;
		}
		return { status: result.status, body: data, headers: result.headers };
	};
}
module.exports = { serve };
