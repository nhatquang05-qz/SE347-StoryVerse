const { getConnection } = require('../db/connection');

const newsletterModel = {
	addSubscriber: async (email) => {
		const connection = getConnection();
		const [result] = await connection.execute(
			'INSERT INTO newsletter_subscribers (email, isActive) VALUES (?, 1) ON DUPLICATE KEY UPDATE isActive = 1',
			[email],
		);
		return result;
	},

	getAllSubscribers: async () => {
		const connection = getConnection();
		const [rows] = await connection.execute(
			'SELECT email FROM newsletter_subscribers WHERE isActive = 1',
		);
		return rows;
	},

	checkEmail: async (email) => {
		const connection = getConnection();
		const [rows] = await connection.execute(
			'SELECT id, isActive FROM newsletter_subscribers WHERE email = ?',
			[email],
		);
		return rows.length > 0 && Boolean(rows[0].isActive);
	},

	getSubscriberStats: async () => {
		const connection = getConnection();
		const [rows] = await connection.execute(
			'SELECT COUNT(*) AS totalSubscribers, COALESCE(SUM(CASE WHEN isActive = 1 THEN 1 ELSE 0 END), 0) AS activeSubscribers FROM newsletter_subscribers',
		);
		return {
			totalSubscribers: Number(rows[0]?.totalSubscribers || 0),
			activeSubscribers: Number(rows[0]?.activeSubscribers || 0),
		};
	},
};

module.exports = newsletterModel;
