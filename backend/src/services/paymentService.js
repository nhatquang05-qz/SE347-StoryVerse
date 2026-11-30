const { withTransaction } = require('../db/connection');
const paymentModel = require('../models/paymentModel');
const { addCoinExperience } = require('../utils/experience');

const processRecharge = async (userId, pack, amount, transactionCode) => withTransaction(async (conn) => {
	// Khóa user tồn tại trước khi đọc transaction, không dựa vào khóa một row chưa có.
	const user = await paymentModel.lockRechargeUser(conn, userId);
	if (!user) throw { status: 404, error: 'Không tìm thấy người dùng.' };
	const existing = await paymentModel.getTransactionByCode(transactionCode, conn);
	if (existing) {
		if (existing.status === 'SUCCESS' && existing.type === 'RECHARGE' && Number(existing.userId) === userId && Number(existing.orderId) === pack.id && Number(existing.amount) === amount) {
			return { duplicate: true, coinBalance: Number(user.coinBalance), level: Number(user.level), levelUpOccurred: false };
		}
		throw { status: 409, error: 'Giao dịch không khớp hoặc đã được xử lý.' };
	}
	const coins = pack.coins + pack.bonus;
	const progress = addCoinExperience(user.level, user.exp, coins);
	const balance = Number(user.coinBalance) + coins;
	if (!Number.isSafeInteger(balance)) throw { status: 400, error: 'Số dư Xu không hợp lệ.' };
	// Bản ghi unique và cập nhật số dư phải commit/rollback cùng connection.
	await paymentModel.createTransactionRaw(userId, pack.id, amount, 'SUCCESS', 'RECHARGE', `Nạp gói ${pack.id}: ${coins} Xu`, transactionCode, conn);
	await paymentModel.saveRechargeProgress(conn, userId, balance, progress.level, progress.exp);
	return { coinBalance: balance, ...progress, levelUpOccurred: progress.level > Number(user.level) };
});

module.exports = { processRecharge };
