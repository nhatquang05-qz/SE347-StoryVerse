const { test } = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../fixtures/config.fixture');
const { loader } = require('../helpers/load.helper');

const auth = (model = {}) => loader({ 'models/userModel.js': model })('services/authService.js');
for (const body of [
	{},
	{ email: 'reader@example.test' },
	{ email: 'reader@example.test', password: '12345' },
]) {
	test(`register rejects missing/short credentials ${JSON.stringify(body)}`, async () => {
		await assert.rejects(auth().registerService(body), { status: 400 });
	});
}
test('register rejects duplicate email', async () => {
	await assert.rejects(
		auth({ findUserByEmail: async () => ({ id: 1 }) }).registerService({
			email: 'a@b.test',
			password: '123456',
		}),
		{ status: 409 },
	);
});
test('register hashes password before storage', async () => {
	let saved;
	const service = auth({
		findUserByEmail: async () => null,
		createNewUser: async (...args) => {
			saved = args;
			return 8;
		},
	});
	assert.equal(
		(await service.registerService({ email: 'a@b.test', password: '123456' })).userId,
		8,
	);
	assert.notEqual(saved[1], '123456');
	assert.equal(await bcrypt.compare('123456', saved[1]), true);
});
test('login rejects absent user and wrong password', async () => {
	await assert.rejects(
		auth({ findUserByEmail: async () => null }).loginService({ email: 'a', password: 'b' }),
		{ status: 401 },
	);
	await assert.rejects(
		auth({
			findUserByEmail: async () => ({ password: await bcrypt.hash('correct', 4) }),
		}).loginService({ email: 'a', password: 'wrong' }),
		{ status: 401 },
	);
});
test('login signs one-hour JWT and omits password', async () => {
	const service = auth({
		findUserByEmail: async () => ({
			id: 7,
			email: 'reader@example.test',
			password: await bcrypt.hash('correct', 4),
		}),
	});
	const result = await service.loginService({
		email: 'reader@example.test',
		password: 'correct',
	});
	const payload = jwt.verify(result.token, config.JWT_SECRET);
	assert.equal(payload.id, 7);
	assert.equal(payload.exp - payload.iat, 3600);
	assert.equal(Object.hasOwn(result.user, 'password'), false);
});
test('reset rejects unknown or expired reset token', async () => {
	await assert.rejects(
		auth({ findUserByResetToken: async () => null }).resetPasswordService({
			token: 'expired',
			password: '123456',
		}),
		{ status: 400 },
	);
});
test('BUG-AUTH-01 banned account must not receive a login token', async () => {
	const service = auth({
		findUserByEmail: async () => ({
			id: 7,
			email: 'reader@example.test',
			isBanned: 1,
			password: await bcrypt.hash('correct', 4),
		}),
	});
	await assert.rejects(
		service.loginService({ email: 'reader@example.test', password: 'correct' }),
		{ status: 403 },
	);
});
