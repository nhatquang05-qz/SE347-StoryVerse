const GiftCode = require('../models/giftcodeModel');
const mysql = require('mysql2/promise');
const dbConfig = require('../config/dbConfig');

const redeemGiftCode = async (req, res) => {
    const { code } = req.body;
    const userId = req.userId;
    if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });
    if (typeof code !== 'string' || !code.trim()) return res.status(400).json({ success: false, message: 'Vui lòng nhập mã quà tặng.' });
    let connection;
    const reject = (message, status = 400) => { throw Object.assign(new Error(message), { status }); };
    try {
        connection = await mysql.createConnection(dbConfig);
        await connection.beginTransaction();
        const giftCode = await GiftCode.findByCode(code.trim(), connection, true);
        if (!giftCode || !giftCode.isActive) reject('Mã không tồn tại hoặc đã bị khóa.', 404);
        if (giftCode.expiryDate && new Date(giftCode.expiryDate) < new Date()) reject('Mã quà tặng đã hết hạn.');
        if (giftCode.usageLimit > 0 && giftCode.usedCount >= giftCode.usageLimit) reject('Mã quà tặng đã hết lượt sử dụng.');
        if (await GiftCode.checkUsage(userId, giftCode.id, connection)) reject('Bạn đã sử dụng mã này rồi.');
        const progress = await GiftCode.updateUserRewards(userId, giftCode.coinReward, giftCode.expReward, connection);
        await GiftCode.recordUsage(userId, giftCode.id, connection);
        await GiftCode.incrementUsedCount(giftCode.id, connection);
        if (giftCode.voucherId) await GiftCode.addVoucherToUser(userId, giftCode.voucherId, connection);
        await connection.commit();
        res.json({ success: true, message: 'Đổi quà thành công!', ...progress });
    } catch (error) {
        if (connection) await connection.rollback();
        if (!error.status) console.error(error);
        res.status(error.status || 500).json({ success: false, message: error.status ? error.message : 'Lỗi server.' });
    } finally {
        if (connection) await connection.end();
    }
};
const getAllGiftCodes = async (req, res) => {
    try {
        const codes = await GiftCode.getAll();
        res.status(200).json(codes);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi lấy danh sách giftcode' });
    }
};

const createGiftCode = async (req, res) => {
    try {
        await GiftCode.create(req.body);
        res.status(201).json({ success: true, message: 'Tạo giftcode thành công' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Lỗi tạo giftcode (Có thể trùng mã)' });
    }
};

const updateGiftCode = async (req, res) => {
    try {
        const { id } = req.params;
        await GiftCode.update(id, req.body);
        res.status(200).json({ success: true, message: 'Cập nhật thành công' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Lỗi cập nhật' });
    }
};

const deleteGiftCode = async (req, res) => {
    try {
        const { id } = req.params;
        await GiftCode.delete(id);
        res.status(200).json({ success: true, message: 'Xóa thành công' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Lỗi xóa giftcode' });
    }
};

module.exports = { 
    redeemGiftCode,
    getAllGiftCodes,
    createGiftCode,
    updateGiftCode,
    deleteGiftCode
};
