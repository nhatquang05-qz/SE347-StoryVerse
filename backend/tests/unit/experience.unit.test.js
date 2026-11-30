const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
	normalizeExperience,
	addExperience,
	addCoinExperience,
} = require('../../src/utils/experience');
const normalizeUser = require('../../src/utils/ensureUserDataTypes');

for (const [level, exp, expected] of [
	[1, 99.999, { level: 2, exp: 0 }],
	['2', '250.25', { level: 4, exp: 50.25 }],
	[-1, -20, { level: 1, exp: 0 }],
	[NaN, Infinity, { level: 1, exp: 0 }],
])
	test(`normalize experience ${level}/${exp}`, () =>
		assert.deepEqual(normalizeExperience(level, exp), expected));

test('EXP addition carries across levels', () =>
	assert.deepEqual(addExperience(1, 90, 220), { level: 4, exp: 10 }));
test('coin EXP changes rate after level boundary', () =>
	assert.deepEqual(addCoinExperience(1, 90, 150), { level: 2, exp: 10 }));
test('high level coin EXP terminates at rate cutoff', () =>
	assert.deepEqual(addCoinExperience(100, 0, 1e10), { level: 100, exp: 0 }));
for (const invalid of [-1, NaN, Infinity]) {
	test(`reject invalid experience gain ${invalid}`, () =>
		assert.throws(() => addExperience(1, 0, invalid), { status: 400 }));
	test(`reject invalid coins ${invalid}`, () =>
		assert.throws(() => addCoinExperience(1, 0, invalid), { status: 400 }));
}
test('reject unsafe EXP overflow', () =>
	assert.throws(() => normalizeExperience(1, Number.MAX_VALUE), { status: 400 }));
test('normalize user without mutating input', () => {
	const user = { id: 7, level: '1', exp: '100', coinBalance: '12', addresses: '[]' };
	const result = normalizeUser(user);
	assert.equal(result.id, '7');
	assert.equal(result.level, 2);
	assert.equal(result.exp, 0);
	assert.equal(result.coinBalance, 12);
	assert.deepEqual(result.addresses, []);
	assert.equal(user.exp, '100');
	assert.equal(normalizeUser(null), null);
});
