const { getConnection } = require('../db/connection');

const parseImagesField = (rawImages) => {
	if (Array.isArray(rawImages)) {
		return rawImages.filter((item) => typeof item === 'string' && item.trim() !== '');
	}
	if (typeof rawImages === 'string' && rawImages.trim() !== '') {
		try {
			const parsed = JSON.parse(rawImages);
			if (Array.isArray(parsed)) {
				return parsed.filter((item) => typeof item === 'string' && item.trim() !== '');
			}
			if (typeof parsed === 'string' && parsed.trim() !== '') {
				return [parsed.trim()];
			}
		} catch {
			return [rawImages.trim()];
		}
	}
	return [];
};

const normalizeComplaintRow = (row) => {
	if (!row) return null;
	return {
		...row,
		complaintType: row.complaintType || 'ORDER',
		images: parseImagesField(row.images),
	};
};

const createComplaintRaw = async ({
	userId,
	orderId,
	reason,
	requestedResolution,
	description,
	images,
	video,
}) => {
	const connection = getConnection();
	const normalizedImages = parseImagesField(images);
	const [result] = await connection.execute(
		`INSERT INTO complaints (userId, complaintType, orderId, reason, requestedResolution, description, images, video, status, createdAt)
		 VALUES (?, 'ORDER', ?, ?, ?, ?, ?, ?, 'PENDING', NOW())`,
		[
			userId,
			orderId,
			reason,
			requestedResolution,
			description,
			JSON.stringify(normalizedImages),
			video || null,
		],
	);
	return result.insertId;
};

const createRechargeComplaintRaw = async ({
	userId,
	transactionId,
	transactionCode,
	packId,
	rechargeAmount,
	reason,
	requestedResolution,
	description,
	images,
	video,
}) => {
	const connection = getConnection();
	const normalizedImages = parseImagesField(images);
	const [result] = await connection.execute(
		`INSERT INTO complaints (
			userId, complaintType, orderId, transactionId, transactionCode, packId, rechargeAmount,
			reason, requestedResolution, description, images, video, status, createdAt
		)
		VALUES (?, 'RECHARGE', NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', NOW())`,
		[
			userId,
			transactionId || null,
			transactionCode || null,
			packId || null,
			rechargeAmount !== undefined && rechargeAmount !== null ? rechargeAmount : null,
			reason,
			requestedResolution,
			description,
			JSON.stringify(normalizedImages),
			video || null,
		],
	);
	return result.insertId;
};

const getComplaintByOrderRaw = async (orderId) => {
	const connection = getConnection();
	const [rows] = await connection.execute(
		"SELECT * FROM complaints WHERE orderId = ? AND complaintType = 'ORDER' LIMIT 1",
		[orderId],
	);
	return normalizeComplaintRow(rows[0] || null);
};

const getOrderForComplaintRaw = async (orderId, userId) => {
	const connection = getConnection();
	const [rows] = await connection.execute(
		'SELECT id, userId, status, totalAmount, paymentMethod, createdAt FROM orders WHERE id = ? AND userId = ? LIMIT 1',
		[orderId, userId],
	);
	return rows[0] || null;
};

const getRechargeTransactionForComplaintRaw = async (transactionId, userId) => {
	const connection = getConnection();
	const [rows] = await connection.execute(
		`SELECT id, userId, orderId, transactionCode, amount, status, type, description, createdAt
		 FROM payment_transactions
		 WHERE id = ? AND userId = ? AND UPPER(type) IN ('RECHARGE', 'DEPOSIT')
		 LIMIT 1`,
		[transactionId, userId],
	);
	return rows[0] || null;
};

const getRechargeComplaintByTransactionIdRaw = async (transactionId) => {
	const connection = getConnection();
	const [rows] = await connection.execute(
		"SELECT * FROM complaints WHERE complaintType = 'RECHARGE' AND transactionId = ? LIMIT 1",
		[transactionId],
	);
	return normalizeComplaintRow(rows[0] || null);
};

const getMyRechargeComplaintsRaw = async (userId) => {
	const connection = getConnection();
	const [rows] = await connection.execute(
		`SELECT
			c.*,
			COALESCE(c.transactionCode, pt.transactionCode) AS transactionCode,
			COALESCE(c.rechargeAmount, pt.amount) AS rechargeAmount,
			pt.status AS transactionStatus,
			pt.description AS transactionDescription,
			pt.createdAt AS transactionCreatedAt,
			rp.coins AS packCoins,
			rp.bonus AS packBonus,
			rp.price AS packPrice,
			rp.name AS packName
		 FROM complaints c
		 LEFT JOIN payment_transactions pt ON c.transactionId = pt.id
		 LEFT JOIN recharge_packs rp ON c.packId = rp.id
		 WHERE c.userId = ? AND c.complaintType = 'RECHARGE'
		 ORDER BY c.createdAt DESC`,
		[userId],
	);
	return rows.map((row) => normalizeComplaintRow(row));
};

const isOrderOwner = async (orderId, userId) => {
	const order = await getOrderForComplaintRaw(orderId, userId);
	return Boolean(order);
};

const lockComplaintByIdTx = async (connection, id) => {
	const [rows] = await connection.execute('SELECT * FROM complaints WHERE id = ? FOR UPDATE', [
		id,
	]);
	return normalizeComplaintRow(rows[0] || null);
};

const updateComplaintStatusTx = async (
	connection,
	{
		id,
		adminReply,
		status,
		resolutionType,
		adminId,
		markResolved,
		compensatedCoins,
		markCompensated,
	},
) => {
	await connection.execute(
		`UPDATE complaints
		 SET adminReply = ?,
			 status = ?,
			 resolutionType = ?,
			 adminId = ?,
			 resolvedAt = CASE WHEN ? THEN COALESCE(resolvedAt, NOW()) ELSE NULL END,
			 compensatedCoins = CASE WHEN ? THEN ? ELSE compensatedCoins END,
			 compensatedAt = CASE WHEN ? THEN COALESCE(compensatedAt, NOW()) ELSE compensatedAt END
		 WHERE id = ?`,
		[
			adminReply,
			status,
			resolutionType || null,
			adminId || null,
			markResolved ? 1 : 0,
			markCompensated ? 1 : 0,
			markCompensated ? compensatedCoins : null,
			markCompensated ? 1 : 0,
			id,
		],
	);
};

const updateComplaintStatusRaw = async (params) => {
	const connection = getConnection();
	return updateComplaintStatusTx(connection, params);
};

const getOrderItemsForOrderIdsRaw = async (orderIds) => {
	if (!Array.isArray(orderIds) || orderIds.length === 0) {
		return new Map();
	}
	const connection = getConnection();
	const placeholders = orderIds.map(() => '?').join(', ');
	const [rows] = await connection.execute(
		`SELECT oi.id, oi.orderId, oi.comicId, oi.quantity, oi.price, c.title, c.coverImageUrl
		 FROM order_items oi
		 JOIN comics c ON oi.comicId = c.id
		 WHERE oi.orderId IN (${placeholders})`,
		orderIds,
	);

	const itemsByOrder = new Map();
	for (const row of rows) {
		const key = Number(row.orderId);
		if (!itemsByOrder.has(key)) {
			itemsByOrder.set(key, []);
		}
		itemsByOrder.get(key).push({
			id: row.id,
			comicId: row.comicId,
			quantity: row.quantity,
			price: row.price,
			title: row.title,
			coverImageUrl: row.coverImageUrl,
		});
	}
	return itemsByOrder;
};

const getAllComplaintsRaw = async () => {
	const connection = getConnection();
	const [rows] = await connection.execute(`
		SELECT
			c.*,
			u.fullName,
			u.email,
			o.id AS orderDisplayId,
			o.status AS orderStatus,
			o.totalAmount AS orderTotalAmount,
			o.paymentMethod AS orderPaymentMethod,
			o.fullName AS receiverName,
			o.phone AS receiverPhone,
			o.address AS shippingAddress,
			o.createdAt AS orderCreatedAt,
			COALESCE(
				c.transactionCode,
				pt.transactionCode,
				(
					SELECT t.transactionCode
					FROM payment_transactions t
					WHERE o.id IS NOT NULL
						AND t.orderId COLLATE utf8mb4_unicode_ci = CAST(o.id AS CHAR) COLLATE utf8mb4_unicode_ci
						AND t.type = 'PURCHASE'
					ORDER BY t.id DESC
					LIMIT 1
				)
			) AS transactionCode,
			COALESCE(c.rechargeAmount, pt.amount) AS rechargeAmount,
			pt.status AS transactionStatus,
			pt.description AS transactionDescription,
			pt.createdAt AS transactionCreatedAt,
			rp.coins AS packCoins,
			rp.bonus AS packBonus,
			rp.price AS packPrice,
			rp.name AS packName
		FROM complaints c
		JOIN users u ON c.userId = u.id
		LEFT JOIN orders o ON c.orderId = o.id
		LEFT JOIN payment_transactions pt ON c.transactionId = pt.id
		LEFT JOIN recharge_packs rp ON c.packId = rp.id
		ORDER BY
			CASE c.status
				WHEN 'PENDING' THEN 0
				WHEN 'PROCESSING' THEN 1
				WHEN 'RESOLVED' THEN 2
				ELSE 3
			END,
			c.createdAt DESC
	`);

	const orderIds = [...new Set(rows.map((row) => Number(row.orderId)).filter(Boolean))];
	const itemsByOrder = await getOrderItemsForOrderIdsRaw(orderIds);

	return rows.map((row) => ({
		...normalizeComplaintRow(row),
		orderItems: row.orderId ? itemsByOrder.get(Number(row.orderId)) || [] : [],
	}));
};

const getComplaintByIdRaw = async (id, connection = getConnection()) => {
	const [rows] = await connection.execute(
		`SELECT
			c.*,
			o.status AS orderStatus,
			o.totalAmount AS orderTotalAmount,
			o.paymentMethod AS orderPaymentMethod,
			COALESCE(
				c.transactionCode,
				pt.transactionCode,
				(
					SELECT t.transactionCode
					FROM payment_transactions t
					WHERE o.id IS NOT NULL
						AND t.orderId COLLATE utf8mb4_unicode_ci = CAST(o.id AS CHAR) COLLATE utf8mb4_unicode_ci
						AND t.type = 'PURCHASE'
					ORDER BY t.id DESC
					LIMIT 1
				)
			) AS transactionCode,
			COALESCE(c.rechargeAmount, pt.amount) AS rechargeAmount,
			pt.status AS transactionStatus,
			pt.description AS transactionDescription,
			pt.createdAt AS transactionCreatedAt,
			rp.coins AS packCoins,
			rp.bonus AS packBonus,
			rp.price AS packPrice,
			rp.name AS packName
		FROM complaints c
		LEFT JOIN orders o ON c.orderId = o.id
		LEFT JOIN payment_transactions pt ON c.transactionId = pt.id
		LEFT JOIN recharge_packs rp ON c.packId = rp.id
		WHERE c.id = ?
		LIMIT 1`,
		[id],
	);
	return normalizeComplaintRow(rows[0] || null);
};

module.exports = {
	parseImagesField,
	isOrderOwner,
	getOrderForComplaintRaw,
	getRechargeTransactionForComplaintRaw,
	getRechargeComplaintByTransactionIdRaw,
	getMyRechargeComplaintsRaw,
	createComplaintRaw,
	createRechargeComplaintRaw,
	getComplaintByOrderRaw,
	lockComplaintByIdTx,
	updateComplaintStatusTx,
	updateComplaintStatusRaw,
	getAllComplaintsRaw,
	getComplaintByIdRaw,
};
