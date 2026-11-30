export const validRawUserFixture = {
	id: 42,
	email: 'reader@storyverse.vn',
	fullName: 'Nguyễn Văn A',
	phone: '0912345678',
	addresses: JSON.stringify([
		{
			id: 'addr-1',
			specificAddress: '123 Đường Lê Lợi',
			ward: 'Phường Bến Nghé',
			district: 'Quận 1',
			city: 'TP.HCM',
			isDefault: true,
		},
	]),
	coinBalance: '250',
	lastDailyLogin: '2026-05-01T00:00:00.000Z',
	consecutiveLoginDays: '3',
	level: '5',
	exp: '62.5',
	avatarUrl: 'https://cdn.example.com/avatar.webp',
	levelSystem: 'Tu Tiên',
};
