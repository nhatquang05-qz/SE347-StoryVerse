export interface RechargePack {
	id: number;
	coins: number;
	price: number;
	bonus: number;
}

export type PackTier = 'starter' | 'standard' | 'popular' | 'best-value';

export interface EnrichedRechargePack extends RechargePack {
	totalCoins: number;
	bonusPercent: number;
	pricePerCoin: number;
	savingsPercent: number;
	tier: PackTier;
	badgeLabel: string | null;
	coinStackCount: number;
}

/**
 * Enriches raw recharge packs with conversion-focused metadata:
 * total coins, bonus percentage, unit price, relative savings, and visual tier.
 */
export function enrichRechargePacks(packs: RechargePack[]): EnrichedRechargePack[] {
	if (!Array.isArray(packs) || packs.length === 0) {
		return [];
	}

	const sorted = [...packs].sort((a, b) => a.price - b.price);

	const baseTotal = sorted[0].coins + sorted[0].bonus;
	const basePricePerCoin = baseTotal > 0 ? sorted[0].price / baseTotal : 0;

	// Determine Best Value (highest bonus ratio; tie-break by highest totalCoins)
	let bestValueId: number | null = null;
	let popularId: number | null = null;

	if (sorted.length >= 2) {
		let bestScore = -1;
		let bestCoins = -1;

		for (const pack of sorted) {
			const ratio = pack.coins > 0 ? pack.bonus / pack.coins : 0;
			const total = pack.coins + pack.bonus;
			if (ratio > bestScore || (ratio === bestScore && total > bestCoins)) {
				bestScore = ratio;
				bestCoins = total;
				bestValueId = pack.id;
			}
		}

		// Determine Popular pack: mid-to-upper pack distinct from Best Value
		if (sorted.length >= 3) {
			const preferredIndex = Math.min(
				sorted.length - 2,
				Math.max(1, Math.floor(sorted.length / 2)),
			);
			const candidate = sorted[preferredIndex];
			if (candidate && candidate.id !== bestValueId) {
				popularId = candidate.id;
			} else {
				const fallback = sorted.find(
					(p, idx) => idx > 0 && p.id !== bestValueId,
				);
				popularId = fallback ? fallback.id : null;
			}
		}
	}

	return sorted.map((pack, index) => {
		const totalCoins = Math.max(0, pack.coins + pack.bonus);
		const bonusPercent = pack.coins > 0 ? Math.round((pack.bonus / pack.coins) * 100) : 0;
		const exactPricePerCoin = totalCoins > 0 ? pack.price / totalCoins : 0;
		const pricePerCoin = Math.round(exactPricePerCoin);

		const savingsPercent =
			basePricePerCoin > 0 && exactPricePerCoin > 0 && exactPricePerCoin < basePricePerCoin
				? Math.round(((basePricePerCoin - exactPricePerCoin) / basePricePerCoin) * 100)
				: 0;

		let tier: PackTier = 'standard';
		let badgeLabel: string | null = null;

		if (pack.id === bestValueId) {
			tier = 'best-value';
			badgeLabel = 'Siêu Hời Nhất';
		} else if (pack.id === popularId) {
			tier = 'popular';
			badgeLabel = 'Phổ Biến Nhất';
		} else if (index === 0) {
			tier = 'starter';
			badgeLabel = 'Khởi Đầu';
		}

		const progressRatio = sorted.length > 1 ? index / (sorted.length - 1) : 0;
		const coinStackCount = Math.min(4, Math.max(1, Math.round(1 + progressRatio * 3)));

		return {
			...pack,
			totalCoins,
			bonusPercent,
			pricePerCoin,
			savingsPercent,
			tier,
			badgeLabel,
			coinStackCount,
		};
	});
}

/**
 * Picks the best default pack to highlight on initial load (Popular -> Best Value -> First).
 */
export function getDefaultSelectedPackId(packs: EnrichedRechargePack[]): number | null {
	if (packs.length === 0) return null;
	const popular = packs.find((p) => p.tier === 'popular');
	if (popular) return popular.id;
	const bestValue = packs.find((p) => p.tier === 'best-value');
	if (bestValue) return bestValue.id;
	return packs[0].id;
}

export function formatCoinNumber(amount: number): string {
	return new Intl.NumberFormat('vi-VN').format(amount);
}

export function formatVndPrice(price: number): string {
	return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
}
