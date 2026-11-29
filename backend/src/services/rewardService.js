const { normalizeExperience, addExperience, addCoinExperience } = require('../utils/experience');
const { getConnection } = require('../db/connection');
const userModel = require('../models/userModel'); 
const rewardModel = require('../models/rewardModel');
const { dailyRewardsData, BASE_EXP_PER_PAGE, EXP_RATE_REDUCTION_FACTOR } = require('../utils/constants');

const addExpService = async (userId, { amount, source, coinIncrease = 0 }) => {
    if (!Number.isFinite(amount) || amount < 0 || !Number.isFinite(coinIncrease) || coinIncrease < 0 || !['reading', 'recharge'].includes(source)) {
        throw { status: 400, error: 'Dữ liệu không hợp lệ.' };
    }

    try {
        const user = await userModel.findUserById(userId, true);
        if (!user) throw { status: 404, error: 'User not found' };

        const initialLevel = Number(user.level) || 1;
        let progress = normalizeExperience(user.level, user.exp);
        const currentCoinBalance = Number(user.coinBalance) + coinIncrease;
        if (source === 'recharge') {
            progress = addCoinExperience(progress.level, progress.exp, amount);
        } else {
            const gain = BASE_EXP_PER_PAGE * amount * Math.pow(EXP_RATE_REDUCTION_FACTOR, progress.level - 1);
            progress = addExperience(progress.level, progress.exp, gain);
        }
        const { level: currentLevel, exp: currentExp } = progress;

        await userModel.updateUserBalanceAndExpRaw(userId, currentCoinBalance, currentLevel, currentExp);

        return {
            level: currentLevel,
            exp: currentExp,
            coinBalance: currentCoinBalance,
            levelUpOccurred: currentLevel > initialLevel
        };

    } catch (error) {
        console.error('Add EXP error in service:', error);
        throw { status: error.status || 500, error: error.error || 'Failed to add EXP' };
    }
};

const claimRewardService = async (userId) => {
    const connection = getConnection();
    await connection.beginTransaction();

    try {
        const rewardData = await rewardModel.getUserForRewardRaw(userId, true);
        if (!rewardData) {
            await connection.rollback();
            throw { status: 404, error: 'User not found' };
        }

        const { lastDailyLogin, consecutiveLoginDays, coinBalance } = rewardData;

        const today = new Date();
        const lastLoginDate = new Date(lastDailyLogin);
        const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const lastLoginStart = new Date(lastLoginDate.getFullYear(), lastLoginDate.getMonth(), lastLoginDate.getDate());

        const diffTime = todayStart.getTime() - lastLoginStart.getTime();
        const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays <= 0) {
            await connection.rollback();
            throw { status: 400, error: 'Bạn đã nhận thưởng hôm nay rồi!' };
        }

        let nextLoginDays = parseInt(consecutiveLoginDays) + 1;
        let notificationMessage = '';

        if (diffDays > 1) {
            nextLoginDays = 1;
            notificationMessage = 'Chuỗi đăng nhập đã bị đứt! Bắt đầu lại từ Ngày 1.';
        }

        const currentRewardIndex = (nextLoginDays - 1) % dailyRewardsData.length;
        const reward = dailyRewardsData[currentRewardIndex];

        if (!reward || reward.type !== 'Xu') {
            console.error("Invalid reward data for day:", nextLoginDays, reward);
            await connection.rollback();
            throw { status: 500, error: 'Lỗi dữ liệu phần thưởng.' };
        }

        const rewardCoins = reward.amount;
        const newBalance = parseInt(coinBalance) + rewardCoins;

        await rewardModel.updateDailyLoginRaw(userId, newBalance, nextLoginDays);
        await connection.commit();

        return {
            newBalance,
            nextLoginDays,
            rewardAmount: rewardCoins,
            notificationMessage: notificationMessage || `Đã nhận ${rewardCoins} Xu thưởng đăng nhập Ngày ${nextLoginDays}!`
        };

    } catch (error) {
        await connection.rollback();
        console.error('Claim reward error in service:', error);
        throw { status: error.status || 500, error: error.error || 'Lỗi khi nhận thưởng' };
    }
};

module.exports = { addExpService, claimRewardService };
