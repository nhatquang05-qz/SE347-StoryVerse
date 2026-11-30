const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loader } = require('../helpers/load.helper');
const { sqlMock } = require('../mocks/sql.mock');

for (const patch of [
	{ comicId: 0 },
	{ quantity: 0 },
	{ quantity: 1.5 },
	{ unitCost: -1 },
	{ unitCost: Infinity },
])
	test(`inventory import validation ${JSON.stringify(patch)}`, async () => {
		await assert.rejects(
			loader()('services/inventoryService.js').importStockService(7, {
				comicId: 1,
				quantity: 1,
				unitCost: 10,
				...patch,
			}),
			{ status: 400 },
		);
	});
test('inventory import computes weighted average and audit ledger', async () => {
	const conn = sqlMock([
		{
			match: /FOR UPDATE/,
			rows: [{ id: 1, title: 'Truyện', isDigital: 0, stockQuantity: 10, costPrice: 20 }],
		},
		{ match: /UPDATE comics/, params: [15, 30, 1] },
	]);
	let ledger;
	const service = loader({
		'db/connection.js': { withTransaction: async (work) => work(conn) },
		'models/inventoryModel.js': {
			insertInventoryTransactionTx: async (_, value) => {
				ledger = value;
				return 8;
			},
		},
	})('services/inventoryService.js');
	const result = await service.importStockService(7, { comicId: 1, quantity: 5, unitCost: 50 });
	assert.equal(result.data.costPrice, 30);
	assert.equal(ledger.totalCost, 250);
	assert.equal(ledger.stockAfter, 15);
	assert.equal(ledger.createdBy, 7);
	conn.done();
});
test('inventory release skips already restored order', async () => {
	const conn = sqlMock([
		{
			match: /FOR UPDATE/,
			params: [42],
			rows: [{ id: 42, stockReserved: 0, status: 'PAYMENT_FAILED' }],
		},
	]);
	const result = await loader()('services/inventoryService.js').releaseOrderStockInTx(
		conn,
		42,
		'PAYMENT_FAILED',
		'test',
	);
	assert.equal(result.released, false);
	assert.equal(result.alreadyProcessed, true);
	conn.done();
});
