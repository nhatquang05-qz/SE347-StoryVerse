const crypto = require('node:crypto');
const config = require('../fixtures/config.fixture');

// Oracle độc lập: URLSearchParams theo wire format VNPay, không gọi sortObject production.
function sign(params) {
	const query = new URLSearchParams(
		Object.entries(params).sort(([a], [b]) => a.localeCompare(b)),
	);
	return crypto
		.createHmac('sha512', config.VNP_HASH_SECRET)
		.update(query.toString())
		.digest('hex');
}
function callback(patch = {}) {
	const params = {
		vnp_ResponseCode: '00',
		vnp_OrderInfo: 'Nap xu goi 1 cho user 7',
		vnp_TxnRef: 'RC_TEST_1',
		vnp_Amount: '2000000',
		...patch,
	};
	return { ...params, vnp_SecureHash: sign(params) };
}
module.exports = { sign, callback };
