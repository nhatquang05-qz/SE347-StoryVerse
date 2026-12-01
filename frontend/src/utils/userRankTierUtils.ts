export type RankTierId = 'novice' | 'adept' | 'master' | 'epic' | 'legendary' | 'supreme';

export interface RankTierConfig {
	id: RankTierId;
	rankIndex: number;
	name: string;
	vipTag: string;
	subtitle: string;
	minLevel: number;
	nextTierLevel: number | null;
	nextTierName: string | null;
	stars: number;
	accentColor: string;
	secondaryColor: string;
	glowColor: string;
	hasCrown: boolean;
	hasAuraSpin: boolean;
	hasParticles: boolean;
	hasCornerOrnament: boolean;
	hasGradientName: boolean;
}

export const RANK_TIERS: readonly RankTierConfig[] = [
	{
		id: 'novice',
		rankIndex: 1,
		name: 'Tân Thủ',
		vipTag: 'Hạng Phổ Thông',
		subtitle: 'Khởi đầu hành trình khám phá StoryVerse',
		minLevel: 1,
		nextTierLevel: 4,
		nextTierName: 'Tinh Anh',
		stars: 1,
		accentColor: '#94a3b8',
		secondaryColor: '#64748b',
		glowColor: 'rgba(148, 163, 184, 0.32)',
		hasCrown: false,
		hasAuraSpin: false,
		hasParticles: false,
		hasCornerOrnament: false,
		hasGradientName: false,
	},
	{
		id: 'adept',
		rankIndex: 2,
		name: 'Tinh Anh',
		vipTag: 'VIP II · Lục Ngọc',
		subtitle: 'Độc giả tích cực với dấu ấn riêng',
		minLevel: 4,
		nextTierLevel: 8,
		nextTierName: 'Cao Thủ',
		stars: 2,
		accentColor: '#10b981',
		secondaryColor: '#059669',
		glowColor: 'rgba(16, 185, 129, 0.38)',
		hasCrown: false,
		hasAuraSpin: false,
		hasParticles: false,
		hasCornerOrnament: false,
		hasGradientName: false,
	},
	{
		id: 'master',
		rankIndex: 3,
		name: 'Cao Thủ',
		vipTag: 'VIP III · Lam Bảo',
		subtitle: 'Sở hữu khí chất và uy tín nổi bật',
		minLevel: 8,
		nextTierLevel: 12,
		nextTierName: 'Sử Thi',
		stars: 3,
		accentColor: '#38bdf8',
		secondaryColor: '#2563eb',
		glowColor: 'rgba(56, 189, 248, 0.44)',
		hasCrown: false,
		hasAuraSpin: true,
		hasParticles: false,
		hasCornerOrnament: false,
		hasGradientName: false,
	},
	{
		id: 'epic',
		rankIndex: 4,
		name: 'Sử Thi',
		vipTag: 'VIP IV · Tử Kim',
		subtitle: 'Bậc kỳ tài được cộng đồng ngưỡng mộ',
		minLevel: 12,
		nextTierLevel: 16,
		nextTierName: 'Huyền Thoại',
		stars: 4,
		accentColor: '#c084fc',
		secondaryColor: '#9333ea',
		glowColor: 'rgba(192, 132, 252, 0.5)',
		hasCrown: false,
		hasAuraSpin: true,
		hasParticles: true,
		hasCornerOrnament: true,
		hasGradientName: false,
	},
	{
		id: 'legendary',
		rankIndex: 5,
		name: 'Huyền Thoại',
		vipTag: 'VIP V · Hỏa Phượng',
		subtitle: 'Hào quang rực rỡ, danh chấn thiên hạ',
		minLevel: 16,
		nextTierLevel: 20,
		nextTierName: 'Chí Tôn',
		stars: 5,
		accentColor: '#fb7185',
		secondaryColor: '#ea580c',
		glowColor: 'rgba(251, 113, 133, 0.55)',
		hasCrown: true,
		hasAuraSpin: true,
		hasParticles: true,
		hasCornerOrnament: true,
		hasGradientName: true,
	},
	{
		id: 'supreme',
		rankIndex: 6,
		name: 'Chí Tôn',
		vipTag: 'VIP Tối Thượng · Hoàng Kim',
		subtitle: 'Đỉnh cao tối thượng của vương quốc StoryVerse',
		minLevel: 20,
		nextTierLevel: null,
		nextTierName: null,
		stars: 5,
		accentColor: '#fbbf24',
		secondaryColor: '#f59e0b',
		glowColor: 'rgba(251, 191, 36, 0.62)',
		hasCrown: true,
		hasAuraSpin: true,
		hasParticles: true,
		hasCornerOrnament: true,
		hasGradientName: true,
	},
] as const;

export const getRankTierForLevel = (level: number): RankTierConfig => {
	const safeLevel = Number.isFinite(level) ? Math.max(0, Math.floor(level)) : 1;

	for (let i = RANK_TIERS.length - 1; i >= 0; i--) {
		if (safeLevel >= RANK_TIERS[i].minLevel) {
			return RANK_TIERS[i];
		}
	}

	return RANK_TIERS[0];
};

export const normalizeExpPercent = (exp: number | string | null | undefined): number => {
	const parsed = typeof exp === 'string' ? Number.parseFloat(exp) : Number(exp);
	if (!Number.isFinite(parsed)) return 0;
	return Math.max(0, Math.min(100, Math.round(parsed)));
};

export const getLevelsUntilNextTier = (level: number): number | null => {
	const safeLevel = Number.isFinite(level) ? Math.max(0, Math.floor(level)) : 1;
	const tier = getRankTierForLevel(safeLevel);
	if (tier.nextTierLevel === null) return null;
	return Math.max(1, tier.nextTierLevel - safeLevel);
};
