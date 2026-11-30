const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loader, response } = require('../helpers/load.helper');

const voucher = {
	id: 1,
	isActive: 1,
	usageLimit: null,
	usedCount: 0,
	minOrderValue: 100,
	discountType: 'PERCENT',
	discountValue: 20,
	maxDiscountAmount: 50,
};
for (const [name, patch, total, status, discount] of [
	['percentage', {}, 200, 200, 40],
	['maximum discount', {}, 1000, 200, 50],
	['fixed capped at total', { discountType: 'FIXED', discountValue: 300 }, 200, 200, 200],
	['minimum boundary', {}, 100, 200, 20],
	['below minimum', {}, 99, 400],
	['inactive', { isActive: 0 }, 200, 400],
	['expired', { endDate: '2000-01-01' }, 200, 400],
	['not started', { startDate: '2100-01-01' }, 200, 400],
	['exhausted', { usageLimit: 2, usedCount: 2 }, 200, 400],
])
	test(`voucher ${name}`, async () => {
		const controller = loader({
			'models/voucherModel.js': { getVoucherByCode: async () => ({ ...voucher, ...patch }) },
		})('controllers/voucherController.js');
		const res = response();
		await controller.validateVoucher(
			{ body: { code: 'SALE', totalAmount: total }, headers: {} },
			res,
		);
		assert.equal(res.statusCode, status);
		if (discount !== undefined) assert.equal(res.body.data.calculatedDiscount, discount);
		else assert.equal(res.body.valid, false);
	});

const saleData = {
	name: ' Sale ',
	startTime: '2030-01-02',
	endTime: '2030-01-03',
	items: [{ comicId: 1, salePrice: 50, quantityLimit: 3 }],
};
const validate = loader()('services/flashSaleAdminService.js').validate;
test('flash sale accepts future interval and trims name', () =>
	assert.equal(validate(saleData, null, [], new Date('2030-01-01')).name, 'Sale'));
for (const [name, patch] of [
	['empty name', { name: ' ' }],
	['end boundary', { endTime: '2030-01-01' }],
	['reversed interval', { endTime: '2030-01-02' }],
	['empty items', { items: [] }],
	['duplicate items', { items: [saleData.items[0], saleData.items[0]] }],
	['negative price', { items: [{ ...saleData.items[0], salePrice: -1 }] }],
	['fractional limit', { items: [{ ...saleData.items[0], quantityLimit: 1.5 }] }],
])
	test(`flash sale rejects ${name}`, () =>
		assert.throws(() => validate({ ...saleData, ...patch }, null, [], new Date('2030-01-01')), {
			status: 400,
		}));
test('flash sale cannot lower limit below sold quantity', () =>
	assert.throws(
		() => validate(saleData, null, [{ comicId: 1, soldQuantity: 4 }], new Date('2030-01-01')),
		{ status: 400 },
	));
test('ended flash sale cannot be edited', () =>
	assert.throws(() => validate(saleData, { status: 'ENDED' }, [], new Date('2030-01-01')), {
		status: 409,
	}));

for (const quantity of [0, -1, 1.5, 'bad'])
	test(`cart rejects quantity ${quantity}`, async () => {
		const controller = loader({ 'models/cartModel.js': {} })('controllers/cartController.js');
		const res = response();
		await controller.addToCart({ userId: 7, body: { comicId: 1, quantity } }, res);
		assert.equal(res.statusCode, 400);
	});
test('cart checks aggregate quantity against inventory', async () => {
	const controller = loader({
		'models/cartModel.js': {
			getComicStockRaw: async () => ({ isDigital: 0, stockQuantity: 3 }),
			getCartItemQuantityRaw: async () => 2,
		},
	})('controllers/cartController.js');
	const res = response();
	await controller.addToCart({ userId: 7, body: { comicId: 1, quantity: 2 } }, res);
	assert.equal(res.statusCode, 409);
});
test('cart computes mixed flash-sale subtotal', async () => {
	const controller = loader({
		'models/cartModel.js': {
			getCartByUserId: async () => [{ comicId: 1, price: 100, quantity: 3 }],
		},
		'models/flashSaleModel.js': {
			getActiveFlashSaleForComic: async () => ({
				quantityLimit: 5,
				soldQuantity: 3,
				salePrice: 50,
			}),
		},
	})('controllers/cartController.js');
	const res = response();
	await controller.getCart({ userId: 7 }, res);
	assert.equal(res.body[0].finalTotal, 200);
	assert.deepEqual(res.body[0].priceBreakdown, {
		saleQty: 2,
		salePrice: 50,
		normalQty: 1,
		normalPrice: 100,
	});
});
test('BUG-CART-01 update must reject fractional quantity', async () => {
	let saved;
	const controller = loader({
		'models/cartModel.js': {
			getComicStockRaw: async () => ({ isDigital: 0, stockQuantity: 3 }),
			updateQuantityRaw: async (...args) => {
				saved = args;
			},
			getCartByUserId: async () => [],
		},
	})('controllers/cartController.js');
	const res = response();
	await controller.updateQuantity({ userId: 7, body: { comicId: 1, quantity: 1.5 } }, res);
	assert.equal(res.statusCode, 400, `Đã ghi quantity=${saved?.[2]}`);
});
