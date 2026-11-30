const { getConnection } = require('../db/connection');

const getPhysicalComicsInventoryRaw = async () => {
	const connection = getConnection();
	const [rows] = await connection.execute(
		`SELECT
			c.id,
			c.title,
			c.author,
			c.coverImageUrl,
			c.status,
			c.price,
			c.stockQuantity,
			c.costPrice,
			c.lowStockThreshold,
			c.soldCount,
			c.updatedAt,
			(
				SELECT MAX(it.createdAt)
				FROM inventory_transactions it
				WHERE it.comicId = c.id AND it.type = 'IMPORT'
			) AS lastImportAt
		FROM comics c
		WHERE c.isDigital = 0
		ORDER BY c.stockQuantity ASC, c.updatedAt DESC`,
	);
	return rows;
};

const countPendingReservedOrdersRaw = async () => {
	const connection = getConnection();
	const [rows] = await connection.execute(
		`SELECT COUNT(*) AS total
		FROM orders
		WHERE status = 'PENDING' AND stockReserved = 1`,
	);
	return Number(rows[0]?.total || 0);
};

const getInventoryTransactionsRaw = async ({ limit, offset, comicId, type }) => {
	const connection = getConnection();
	const conditions = ['1=1'];
	const params = [];

	if (comicId) {
		conditions.push('it.comicId = ?');
		params.push(Number(comicId));
	}
	if (type) {
		conditions.push('it.type = ?');
		params.push(type);
	}

	const whereClause = conditions.join(' AND ');
	const [rows] = await connection.query(
		`SELECT
			it.id,
			it.comicId,
			c.title AS comicTitle,
			c.coverImageUrl AS comicCover,
			it.type,
			it.quantityChange,
			it.stockBefore,
			it.stockAfter,
			it.unitCost,
			it.totalCost,
			it.supplier,
			it.referenceType,
			it.referenceId,
			it.note,
			it.createdBy,
			u.fullName AS actorName,
			it.createdAt
		FROM inventory_transactions it
		JOIN comics c ON it.comicId = c.id
		LEFT JOIN users u ON it.createdBy = u.id
		WHERE ${whereClause}
		ORDER BY it.createdAt DESC, it.id DESC
		LIMIT ? OFFSET ?`,
		[...params, Number(limit), Number(offset)],
	);

	const [countRows] = await connection.execute(
		`SELECT COUNT(*) AS total FROM inventory_transactions it WHERE ${whereClause}`,
		params,
	);

	return {
		rows,
		total: Number(countRows[0]?.total || 0),
	};
};

const insertInventoryTransactionTx = async (
	conn,
	{
		comicId,
		type,
		quantityChange,
		stockBefore,
		stockAfter,
		unitCost = null,
		totalCost = null,
		supplier = null,
		referenceType = null,
		referenceId = null,
		note = null,
		createdBy = null,
	},
) => {
	const [result] = await conn.execute(
		`INSERT INTO inventory_transactions
			(comicId, type, quantityChange, stockBefore, stockAfter, unitCost, totalCost, supplier, referenceType, referenceId, note, createdBy)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
		[
			comicId,
			type,
			quantityChange,
			stockBefore,
			stockAfter,
			unitCost,
			totalCost,
			supplier,
			referenceType,
			referenceId,
			note,
			createdBy,
		],
	);
	return result.insertId;
};

const findExpiredPendingOrdersRaw = async () => {
	const connection = getConnection();
	const [rows] = await connection.execute(
		`SELECT id, userId
		FROM orders
		WHERE status = 'PENDING'
			AND paymentMethod = 'VNPAY'
			AND stockReserved = 1
			AND expiresAt IS NOT NULL
			AND expiresAt < NOW()`,
	);
	return rows;
};

module.exports = {
	getPhysicalComicsInventoryRaw,
	countPendingReservedOrdersRaw,
	getInventoryTransactionsRaw,
	insertInventoryTransactionTx,
	findExpiredPendingOrdersRaw,
};
