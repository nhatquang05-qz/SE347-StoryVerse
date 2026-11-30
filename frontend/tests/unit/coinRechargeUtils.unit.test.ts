import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
	enrichRechargePacks,
	getDefaultSelectedPackId,
	formatCoinNumber,
	formatVndPrice,
} from '../../src/utils/coinRechargeUtils.ts';

describe('coinRechargeUtils', () => {
	describe('enrichRechargePacks', () => {
		it('returns an empty array for empty input', () => {
			assert.deepEqual(enrichRechargePacks([]), []);
		});

		it('sorts packs by ascending price and assigns starter, popular, and best-value tiers', () => {
			const packs = [
				{ id: 3, coins: 500, price: 500000, bonus: 150 },
				{ id: 1, coins: 50, price: 50000, bonus: 0 },
				{ id: 2, coins: 200, price: 200000, bonus: 30 },
				{ id: 4, coins: 1000, price: 1000000, bonus: 350 },
			];

			const result = enrichRechargePacks(packs);

			assert.deepEqual(
				result.map((p) => p.id),
				[1, 2, 3, 4],
			);

			assert.equal(result[0].tier, 'starter');
			assert.equal(result[0].totalCoins, 50);
			assert.equal(result[0].bonusPercent, 0);
			assert.equal(result[0].savingsPercent, 0);
			assert.equal(result[0].pricePerCoin, 1000);

			assert.equal(result[2].tier, 'popular');
			assert.equal(result[2].badgeLabel, 'Phổ Biến Nhất');
			assert.equal(result[2].totalCoins, 650);
			assert.equal(result[2].bonusPercent, 30);

			assert.equal(result[3].tier, 'best-value');
			assert.equal(result[3].badgeLabel, 'Siêu Hời Nhất');
			assert.equal(result[3].totalCoins, 1350);
			assert.equal(result[3].bonusPercent, 35);
			assert.ok(result[3].savingsPercent > 0);
			assert.equal(result[3].coinStackCount, 4);
		});

		it('handles a single pack gracefully without crashing', () => {
			const result = enrichRechargePacks([{ id: 10, coins: 100, price: 100000, bonus: 10 }]);
			assert.equal(result.length, 1);
			assert.equal(result[0].tier, 'starter');
			assert.equal(result[0].totalCoins, 110);
			assert.equal(result[0].bonusPercent, 10);
			assert.equal(result[0].coinStackCount, 1);
		});

		it('handles zero-coin edge case safely without NaN or Infinity', () => {
			const result = enrichRechargePacks([{ id: 99, coins: 0, price: 10000, bonus: 0 }]);
			assert.equal(result[0].totalCoins, 0);
			assert.equal(result[0].bonusPercent, 0);
			assert.equal(result[0].pricePerCoin, 0);
			assert.equal(result[0].savingsPercent, 0);
		});
	});

	describe('getDefaultSelectedPackId', () => {
		it('returns null when pack list is empty', () => {
			assert.equal(getDefaultSelectedPackId([]), null);
		});

		it('prefers the popular pack when available', () => {
			const enriched = enrichRechargePacks([
				{ id: 1, coins: 50, price: 50000, bonus: 0 },
				{ id: 2, coins: 200, price: 200000, bonus: 20 },
				{ id: 3, coins: 500, price: 500000, bonus: 150 },
			]);
			assert.equal(getDefaultSelectedPackId(enriched), 2);
		});

		it('falls back to best-value when only two packs exist', () => {
			const enriched = enrichRechargePacks([
				{ id: 1, coins: 50, price: 50000, bonus: 0 },
				{ id: 2, coins: 500, price: 500000, bonus: 100 },
			]);
			assert.equal(getDefaultSelectedPackId(enriched), 2);
		});
	});

	describe('formatting helpers', () => {
		it('formats coin numbers and VND prices using Vietnamese locale', () => {
			assert.equal(formatCoinNumber(12500), '12.500');
			const vnd = formatVndPrice(200000);
			assert.ok(vnd.includes('200.000'));
			assert.ok(vnd.includes('₫'));
		});
	});
});
