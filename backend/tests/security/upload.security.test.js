const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loader } = require('../helpers/load.helper');

// Gọi callback kiểm tra metadata thật trong route; không giả lập kết quả validation.
function filter() {
	let options;
	const multer = (value) => {
		options = value;
		return { single: () => (_req, _res, next) => next() };
	};
	multer.memoryStorage = () => ({});
	loader({ multer, 'services/uploadService.js': {} })('routes/uploadRoutes.js');
	return options;
}
test('upload rejects executable metadata', () => {
	const options = filter();
	assert.equal(options.limits.fileSize, 10 * 1024 * 1024);
	options.fileFilter(
		{},
		{ originalname: 'payload.exe', mimetype: 'application/octet-stream' },
		(err) => assert.ok(err instanceof Error),
	);
});
test('upload accepts PNG metadata', () => {
	filter().fileFilter(
		{},
		{ originalname: 'cover.png', mimetype: 'image/png' },
		(err, accepted) => {
			assert.equal(err, null);
			assert.equal(accepted, true);
		},
	);
});
