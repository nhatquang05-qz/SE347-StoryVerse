const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loader } = require('../helpers/load.helper');
const { sqlMock } = require('../mocks/sql.mock');

function order(conn) {
	return loader({ 'db/connection.js': { withTransaction: async (work) => work(conn) } })(
		'models/orderModel.js',
	);
}
const input = {
	userId: 7,
	fullName: 'Độc giả',
	phone: '000',
	address: 'Địa chỉ thử',
	totalAmount: 200,
	paymentMethod: 'COD',
	items: [{ id: 1, quantity: 2, price: 100 }],
};
for (const quantity of [-1, 0, 1.5, Number.MAX_SAFE_INTEGER + 1])
	test(`order rejects invalid quantity ${quantity} before SQL`, async () => {
		const conn = sqlMock([]);
		await assert.rejects(
			order(conn).createOrderWithStockLock({ ...input, items: [{ id: 1, quantity }] }),
			{ status: 400 },
		);
		conn.done();
	});
test('order rejects missing product', async () => {
	const conn = sqlMock([{ match: /FROM comics[\s\S]*FOR UPDATE/, params: [1], rows: [] }]);
	await assert.rejects(order(conn).createOrderWithStockLock(input), { status: 409 });
	conn.done();
});
for (const [name, stock, price] of [
	['out of stock', 0, 100],
	['insufficient stock', 1, 100],
	['stale price', 10, 99],
])
	test(`order rejects ${name}`, async () => {
		const conn = sqlMock([
			{
				match: /FROM comics[\s\S]*FOR UPDATE/,
				params: [1],
				rows: [{ id: 1, isDigital: 0, stockQuantity: stock, price: 100 }],
			},
			{ match: /FROM flash_sale_items[\s\S]*FOR UPDATE/, params: [1], rows: [] },
		]);
		await assert.rejects(
			order(conn).createOrderWithStockLock({
				...input,
				items: [{ id: 1, quantity: 2, price }],
			}),
			{ status: 409 },
		);
		conn.done();
	});
test('order merges duplicate lines and conditionally deducts physical stock', async () => {
	const conn = sqlMock([
		{
			match: /FROM comics[\s\S]*FOR UPDATE/,
			params: [1],
			rows: [
				{
					id: 1,
					title: 'Truyện',
					coverImageUrl: 'cover',
					isDigital: 0,
					stockQuantity: 5,
					price: 100,
					costPrice: 40,
				},
			],
		},
		{ match: /FROM flash_sale_items/, rows: [] },
		{ match: /INSERT INTO orders/, rows: { insertId: 42 } },
		{ match: /stockQuantity >= \?/, params: [2, 1, 2] },
		{ match: /INSERT INTO inventory_transactions/ },
		{ match: /INSERT INTO order_items/, params: [42, 1, 2, 100, 40, 'Truyện', 'cover'] },
	]);
	assert.equal(
		await order(conn).createOrderWithStockLock({
			...input,
			items: [
				{ id: 1, quantity: 1, price: 100 },
				{ id: 1, quantity: 1, price: 100 },
			],
		}),
		42,
	);
	conn.done();
});
test('BUG-ORDER-01 order must reject or recompute tampered total', async () => {
	let storedTotal;
	const conn = {
		async execute(sql, params) {
			if (/FROM comics/.test(sql))
				return [[{ id: 1, isDigital: 0, stockQuantity: 5, price: 100, costPrice: 0 }]];
			if (/FROM flash_sale_items/.test(sql)) return [[]];
			if (/INSERT INTO orders/.test(sql)) storedTotal = params[4];
			return [{ insertId: 42, affectedRows: 1 }];
		},
	};
	await assert.rejects(order(conn).createOrderWithStockLock({ ...input, totalAmount: 1 }), { status: 409 });
	assert.equal(storedTotal, undefined, 'Không ghi đơn có tổng tiền bị sửa');
});
test('voucher SQL keeps hostile code in parameter binding', async () => {
	const value = "x' OR 1=1 --";
	const conn = sqlMock([
		{ match: /^SELECT \* FROM vouchers WHERE code = \?$/, params: [value], rows: [] },
	]);
	const model = loader({ 'db/connection.js': { getConnection: () => conn } })(
		'models/voucherModel.js',
	);
	assert.equal(await model.getVoucherByCode(value), undefined);
	conn.done();
});
