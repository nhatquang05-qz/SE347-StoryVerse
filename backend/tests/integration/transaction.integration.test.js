const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loader } = require('../helpers/load.helper');

async function database(t, failure) {
	const events = [];
	const conn = {};
	for (const method of ['beginTransaction', 'commit', 'rollback', 'release'])
		conn[method] = async () => {
			events.push(method);
			if (failure === method) throw new Error(method);
		};
	const load = loader({
		'db/connection.js': undefined,
		'mysql2/promise': {
			createConnection: async () => ({ end: async () => {} }),
			createPool: () => ({ getConnection: async () => conn, end: async () => {} }),
		},
	});
	const db = load('db/connection.js');
	await db.connectDB();
	t.after(() => db.closeDB());
	return { db, events, conn };
}
test('transaction commits and releases connection', async (t) => {
	const { db, events, conn } = await database(t);
	assert.equal(
		await db.withTransaction(async (value) => {
			assert.equal(value, conn);
			events.push('work');
			return 42;
		}),
		42,
	);
	assert.deepEqual(events, ['beginTransaction', 'work', 'commit', 'release']);
});
test('transaction rolls back and preserves callback error', async (t) => {
	const { db, events } = await database(t);
	const error = new Error('failed write');
	await assert.rejects(
		db.withTransaction(async () => {
			throw error;
		}),
		(err) => err === error,
	);
	assert.deepEqual(events, ['beginTransaction', 'rollback', 'release']);
});
test('commit failure rolls back and releases connection', async (t) => {
	const { db, events } = await database(t, 'commit');
	await assert.rejects(
		db.withTransaction(async () => 42),
		/commit/,
	);
	assert.deepEqual(events, ['beginTransaction', 'commit', 'rollback', 'release']);
});
test('BUG-DB-01 begin failure must release pooled connection', async (t) => {
	const { db, events } = await database(t, 'beginTransaction');
	await assert.rejects(
		db.withTransaction(async () => assert.fail('callback must not run')),
		/beginTransaction/,
	);
	assert.deepEqual(events, ['beginTransaction', 'release']);
});
