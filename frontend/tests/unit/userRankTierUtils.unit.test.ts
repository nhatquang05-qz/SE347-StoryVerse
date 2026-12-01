import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
	RANK_TIERS,
	getLevelsUntilNextTier,
	getRankTierForLevel,
	normalizeExpPercent,
} from '../../src/utils/userRankTierUtils.ts';

describe('userRankTierUtils', () => {
	describe('getRankTierForLevel', () => {
		it('maps every tier boundary level to the expected progressive VIP tier', () => {
			assert.equal(getRankTierForLevel(1).id, 'novice');
			assert.equal(getRankTierForLevel(3).id, 'novice');
			assert.equal(getRankTierForLevel(4).id, 'adept');
			assert.equal(getRankTierForLevel(7).id, 'adept');
			assert.equal(getRankTierForLevel(8).id, 'master');
			assert.equal(getRankTierForLevel(11).id, 'master');
			assert.equal(getRankTierForLevel(12).id, 'epic');
			assert.equal(getRankTierForLevel(15).id, 'epic');
			assert.equal(getRankTierForLevel(16).id, 'legendary');
			assert.equal(getRankTierForLevel(19).id, 'legendary');
			assert.equal(getRankTierForLevel(20).id, 'supreme');
			assert.equal(getRankTierForLevel(99).id, 'supreme');
		});

		it('falls back safely to novice for zero, negative, fractional, or invalid numbers', () => {
			assert.equal(getRankTierForLevel(0).id, 'novice');
			assert.equal(getRankTierForLevel(-5).id, 'novice');
			assert.equal(getRankTierForLevel(Number.NaN).id, 'novice');
			assert.equal(getRankTierForLevel(Number.POSITIVE_INFINITY).id, 'novice');
			assert.equal(getRankTierForLevel(15.9).id, 'epic');
		});

		it('unlocks progressively richer VIP visual flags at higher tiers', () => {
			assert.equal(RANK_TIERS.length, 6);
			const novice = getRankTierForLevel(1);
			const master = getRankTierForLevel(8);
			const epic = getRankTierForLevel(12);
			const legendary = getRankTierForLevel(16);
			const supreme = getRankTierForLevel(20);

			assert.equal(novice.hasAuraSpin, false);
			assert.equal(novice.hasCrown, false);
			assert.equal(master.hasAuraSpin, true);
			assert.equal(master.hasParticles, false);
			assert.equal(epic.hasParticles, true);
			assert.equal(epic.hasCornerOrnament, true);
			assert.equal(epic.hasCrown, false);
			assert.equal(legendary.hasCrown, true);
			assert.equal(legendary.hasGradientName, true);
			assert.equal(supreme.hasCrown, true);
			assert.equal(supreme.nextTierLevel, null);
		});
	});

	describe('normalizeExpPercent', () => {
		it('clamps and rounds numeric and string exp values into [0, 100]', () => {
			assert.equal(normalizeExpPercent(0), 0);
			assert.equal(normalizeExpPercent(42.6), 43);
			assert.equal(normalizeExpPercent('78.2'), 78);
			assert.equal(normalizeExpPercent(150), 100);
			assert.equal(normalizeExpPercent(-12), 0);
		});

		it('returns 0 for null, undefined, or non-numeric inputs', () => {
			assert.equal(normalizeExpPercent(null), 0);
			assert.equal(normalizeExpPercent(undefined), 0);
			assert.equal(normalizeExpPercent('invalid'), 0);
			assert.equal(normalizeExpPercent(Number.NaN), 0);
		});
	});

	describe('getLevelsUntilNextTier', () => {
		it('computes remaining levels to next VIP tier and returns null at supreme', () => {
			assert.equal(getLevelsUntilNextTier(1), 3);
			assert.equal(getLevelsUntilNextTier(3), 1);
			assert.equal(getLevelsUntilNextTier(4), 4);
			assert.equal(getLevelsUntilNextTier(16), 4);
			assert.equal(getLevelsUntilNextTier(19), 1);
			assert.equal(getLevelsUntilNextTier(20), null);
			assert.equal(getLevelsUntilNextTier(50), null);
		});
	});
});
