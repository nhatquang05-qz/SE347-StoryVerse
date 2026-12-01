const { getConnection } = require('../db/connection');

const getAdminNotificationRawData = async () => {
	const connection = getConnection();

	const [
		[contactCountRows],
		[complaintCountRows],
		[avatarCountRows],
		[reportCountRows],
		[orderCountRows],
		[recentContacts],
		[recentComplaints],
		[recentAvatars],
		[recentReports],
		[recentOrders],
	] = await Promise.all([
		connection.execute(
			"SELECT COUNT(*) AS count FROM contact_messages WHERE status = 'pending'",
		),
		connection.execute(
			"SELECT COUNT(*) AS count FROM complaints WHERE status IN ('PENDING', 'PROCESSING')",
		),
		connection.execute(
			"SELECT COUNT(*) AS count FROM users WHERE pendingAvatarUrl IS NOT NULL AND TRIM(pendingAvatarUrl) <> ''",
		),
		connection.execute("SELECT COUNT(*) AS count FROM reports WHERE status = 'PENDING'"),
		connection.execute("SELECT COUNT(*) AS count FROM orders WHERE status = 'PENDING'"),
		connection.execute(
			`SELECT id, name, subject, message, createdAt
			 FROM contact_messages
			 WHERE status = 'pending'
			 ORDER BY createdAt DESC
			 LIMIT 5`,
		),
		connection.execute(
			`SELECT c.id, c.complaintType, c.orderId, c.transactionCode, c.reason, c.status, c.createdAt, u.fullName
			 FROM complaints c
			 LEFT JOIN users u ON c.userId = u.id
			 WHERE c.status IN ('PENDING', 'PROCESSING')
			 ORDER BY c.createdAt DESC
			 LIMIT 5`,
		),
		connection.execute(
			`SELECT id, fullName, email
			 FROM users
			 WHERE pendingAvatarUrl IS NOT NULL AND TRIM(pendingAvatarUrl) <> ''
			 ORDER BY id DESC
			 LIMIT 5`,
		),
		connection.execute(
			`SELECT r.id, r.targetType, r.reason, r.createdAt, u.fullName AS reporterName
			 FROM reports r
			 LEFT JOIN users u ON r.reporterId = u.id
			 WHERE r.status = 'PENDING'
			 ORDER BY r.createdAt DESC
			 LIMIT 5`,
		),
		connection.execute(
			`SELECT id, fullName, totalAmount, paymentMethod, createdAt
			 FROM orders
			 WHERE status = 'PENDING'
			 ORDER BY createdAt DESC
			 LIMIT 5`,
		),
	]);

	return {
		counts: {
			contact: Number(contactCountRows[0]?.count || 0),
			complaints: Number(complaintCountRows[0]?.count || 0),
			avatars: Number(avatarCountRows[0]?.count || 0),
			reports: Number(reportCountRows[0]?.count || 0),
			orders: Number(orderCountRows[0]?.count || 0),
		},
		recent: {
			contacts: recentContacts,
			complaints: recentComplaints,
			avatars: recentAvatars,
			reports: recentReports,
			orders: recentOrders,
		},
	};
};

module.exports = {
	getAdminNotificationRawData,
};
