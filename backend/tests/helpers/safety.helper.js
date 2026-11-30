const net = require('node:net');
const tls = require('node:tls');

// Chỉ cho phép kết nối tới cổng HTTP do chính test vừa mở.
const ports = new Set();
const originalConnect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function (...args) {
	let options = args[0];
	if (Array.isArray(options)) options = options[0];
	if (typeof options !== 'object') options = { port: options, host: args[1] };
	if (!['127.0.0.1', '::1'].includes(options.host) || !ports.has(Number(options.port))) {
		throw new Error('TEST SAFETY: kết nối mạng ngoài test server bị chặn');
	}
	return originalConnect.apply(this, args);
};
tls.connect = () => {
	throw new Error('TEST SAFETY: TLS/external API bị chặn');
};
module.exports = { ports };
