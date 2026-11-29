const { getConnection } = require('../db/connection');
const { addExperience } = require('../utils/experience');

const GiftCode = {
  findByCode: async (code, connection = getConnection(), lock = false) => {
    const [rows] = await connection.query(`SELECT * FROM giftcodes WHERE code = ? ${lock ? 'FOR UPDATE' : ''}`, [code]);
    return rows[0];
  },

  checkUsage: async (userId, giftcodeId, connection = getConnection()) => {
    const [rows] = await connection.query('SELECT * FROM user_giftcode_usage WHERE userId = ? AND giftcodeId = ?', [userId, giftcodeId]);
    return rows[0];
  },

  recordUsage: async (userId, giftcodeId, connection) => {
    await connection.query('INSERT INTO user_giftcode_usage (userId, giftcodeId) VALUES (?, ?)', [userId, giftcodeId]);
  },

  incrementUsedCount: async (giftcodeId, connection) => {
    await connection.query('UPDATE giftcodes SET usedCount = usedCount + 1 WHERE id = ?', [giftcodeId]);
  },

  updateUserRewards: async (userId, coin, exp, connection) => {
    coin = Number(coin || 0);
    if (!Number.isFinite(coin) || coin < 0) throw Object.assign(new Error('Xu thưởng không hợp lệ.'), { status: 400 });
    const [[user]] = await connection.query('SELECT level, exp, coinBalance FROM users WHERE id = ? FOR UPDATE', [userId]);
    if (!user) throw Object.assign(new Error('Không tìm thấy người dùng.'), { status: 404 });
    const progress = addExperience(user.level, user.exp, exp || 0);
    await connection.query('UPDATE users SET coinBalance = coinBalance + ?, level = ?, exp = ? WHERE id = ?', [coin, progress.level, progress.exp, userId]);
    return { ...progress, coinBalance: Number(user.coinBalance) + coin, levelUpOccurred: progress.level > Number(user.level) };
  },

   
  addVoucherToUser: async (userId, voucherId, connection) => {
    if (!voucherId) return;
    
     
    const [existing] = await connection.query(
        'SELECT id FROM user_vouchers WHERE userId = ? AND voucherId = ?', 
        [userId, voucherId]
    );

    if (existing.length > 0) {
         
        return; 
    }

    await connection.query('INSERT INTO user_vouchers (userId, voucherId, isUsed) VALUES (?, ?, 0)', [userId, voucherId]);
  },

   
  getAll: async () => {
    const connection = await getConnection();
    const [rows] = await connection.query('SELECT * FROM giftcodes ORDER BY id DESC');
    return rows;
  },

  create: async (data) => {
    const connection = await getConnection();
    const { code, coinReward, expReward, voucherId, usageLimit, expiryDate } = data;
    const [result] = await connection.query(
      'INSERT INTO giftcodes (code, coinReward, expReward, voucherId, usageLimit, expiryDate, isActive) VALUES (?, ?, ?, ?, ?, ?, 1)',
      [code, coinReward || 0, expReward || 0, voucherId || null, usageLimit || 1, expiryDate]
    );
    return result.insertId;
  },

  update: async (id, data) => {
    const connection = await getConnection();
    const { code, coinReward, expReward, voucherId, usageLimit, expiryDate, isActive } = data;
    await connection.query(
      'UPDATE giftcodes SET code = ?, coinReward = ?, expReward = ?, voucherId = ?, usageLimit = ?, expiryDate = ?, isActive = ? WHERE id = ?',
      [code, coinReward, expReward, voucherId, usageLimit, expiryDate, isActive, id]
    );
  },

  delete: async (id) => {
    const connection = await getConnection();
    await connection.query('DELETE FROM giftcodes WHERE id = ?', [id]);
  }
};

module.exports = GiftCode;
