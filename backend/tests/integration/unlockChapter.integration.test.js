const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loader } = require('../helpers/load.helper');

test('AUDIT-HIGH-02 unlockChapterService returns already unlocked even when coinBalance is 0', async () => {
	let balanceUpdated = false;
	const txConn = { tag: 'tx-conn' };
	const service = loader({
		'db/connection.js': {
			withTransaction: async (fn) => fn(txConn),
		},
		'models/comicModel.js': {
			findChapterForUnlock: async () => ({ price: 50, comicId: 10 }),
			findUnlockedChapter: async () => true,
		},
		'models/userModel.js': {
			findUserById: async (_id, lock, conn) => {
				assert.equal(lock, true);
				assert.equal(conn, txConn);
				return { coinBalance: 0, level: 2, exp: 15 };
			},
			updateUserBalanceAndExpRaw: async () => {
				balanceUpdated = true;
			},
		},
	})('services/comicService.js');

	const result = await service.unlockChapterService(7, 99);
	assert.equal(result.message, 'Chapter already unlocked.');
	assert.equal(result.coinBalance, 0);
	assert.equal(balanceUpdated, false);
});

test('AUDIT-HIGH-02 unlockChapterService locks user and commits unlock + balance in one transaction', async () => {
	const events = [];
	const txConn = { tag: 'tx-conn' };
	const service = loader({
		'db/connection.js': {
			withTransaction: async (fn) => {
				events.push('begin');
				try {
					const res = await fn(txConn);
					events.push('commit');
					return res;
				} catch (err) {
					events.push('rollback');
					throw err;
				}
			},
		},
		'models/comicModel.js': {
			findChapterForUnlock: async (_chapterId, conn) => {
				assert.equal(conn, txConn);
				return { price: 30, comicId: 10 };
			},
			findUnlockedChapter: async (_userId, _chapterId, conn) => {
				assert.equal(conn, txConn);
				return false;
			},
			insertUnlockedChapter: async (_userId, _chapterId, conn) => {
				assert.equal(conn, txConn);
				events.push('insertUnlock');
			},
		},
		'models/userModel.js': {
			findUserById: async (_id, lock, conn) => {
				assert.equal(lock, true);
				assert.equal(conn, txConn);
				events.push('lockUser');
				return { coinBalance: 100, level: 1, exp: 0 };
			},
			updateUserBalanceAndExpRaw: async (_id, balance, _level, _exp, conn) => {
				assert.equal(conn, txConn);
				assert.equal(balance, 70);
				events.push('updateBalance');
			},
		},
	})('services/comicService.js');

	const result = await service.unlockChapterService(7, 99);
	assert.equal(result.coinBalance, 70);
	assert.deepEqual(events, ['begin', 'lockUser', 'insertUnlock', 'updateBalance', 'commit']);
});

test('AUDIT-HIGH-02 unlockChapterService rolls back transaction if balance update fails', async () => {
	const events = [];
	const txConn = { tag: 'tx-conn' };
	const service = loader({
		'db/connection.js': {
			withTransaction: async (fn) => {
				events.push('begin');
				try {
					const res = await fn(txConn);
					events.push('commit');
					return res;
				} catch (err) {
					events.push('rollback');
					throw err;
				}
			},
		},
		'models/comicModel.js': {
			findChapterForUnlock: async () => ({ price: 30, comicId: 10 }),
			findUnlockedChapter: async () => false,
			insertUnlockedChapter: async () => {
				events.push('insertUnlock');
			},
		},
		'models/userModel.js': {
			findUserById: async () => ({ coinBalance: 100, level: 1, exp: 0 }),
			updateUserBalanceAndExpRaw: async () => {
				throw new Error('DB write error');
			},
		},
	})('services/comicService.js');

	await assert.rejects(service.unlockChapterService(7, 99), { status: 500 });
	assert.deepEqual(events, ['begin', 'insertUnlock', 'rollback']);
});
