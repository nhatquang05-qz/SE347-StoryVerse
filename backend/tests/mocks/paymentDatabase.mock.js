const assert = require('node:assert/strict');

// Driver có lịch khóa chủ động; không chứng minh locking/isolation MySQL.
function paymentDatabase({ transaction = null, failUpdate = false, failInsert = false, packs = [{ id: 1, coins: 500, price: '20000.00', bonus: 50, isActive: 1 }] } = {}) {
	const state = { user: { id: 7, coinBalance: 0, level: 1, exp: 0 }, transaction };
	const events = [];
	let tail = Promise.resolve();
	const makeConnection = () => {
		let unlock;
		let draft;
		return {
			async beginTransaction() { events.push('begin'); },
			async execute(sql, params) {
				if (/SELECT id, coinBalance, level, exp FROM users/.test(sql)) {
					assert.match(sql, /FOR UPDATE$/);
					const previous = tail;
					tail = new Promise((resolve) => { unlock = resolve; });
					await previous;
					draft = structuredClone(state);
					events.push('lock');
					return [[draft.user]];
				}
				assert.ok(draft, 'Các bước phải dùng connection đang khóa user');
				if (/SELECT \* FROM payment_transactions/.test(sql)) return [draft.transaction ? [draft.transaction] : []];
				if (/INSERT INTO payment_transactions/.test(sql)) {
					events.push('insert');
					if (failInsert) throw Object.assign(new Error('insert failed'), { code: 'ER_DUP_ENTRY' });
					assert.equal(draft.transaction, null);
					const [userId, orderId, amount, status, type, description, transactionCode] = params;
					draft.transaction = { userId, orderId, amount, status, type, description, transactionCode };
					return [{ insertId: 1 }];
				}
				if (/UPDATE users SET coinBalance/.test(sql)) {
					events.push('credit');
					if (failUpdate) throw new Error('credit failed');
					const [coinBalance, level, exp, id] = params;
					assert.equal(id, 7);
					draft.user = { id, coinBalance, level, exp };
					return [{ affectedRows: 1 }];
				}
				assert.fail(`SQL ngoài kịch bản: ${sql}`);
			},
			async commit() { events.push('commit'); Object.assign(state, draft); },
			async rollback() { events.push('rollback'); },
			release() { events.push('release'); if (unlock) unlock(); },
		};
	};
	return { state, events, mocks: {
		'db/connection.js': undefined,
		'mysql2/promise': {
			createConnection: async () => ({
				async execute(sql, params) {
					if (/SELECT \* FROM recharge_packs WHERE id = \?/.test(sql)) {
						const found = packs.find((p) => Number(p.id) === Number(params[0]));
						return [found ? [found] : []];
					}
					assert.fail(`Connection SQL ngoài kịch bản: ${sql}`);
				},
				end: async () => {},
			}),
			createPool: () => ({ getConnection: async () => makeConnection(), end: async () => {} }),
		},
	} };
}
module.exports = { paymentDatabase };
