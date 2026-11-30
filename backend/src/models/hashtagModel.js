const { getConnection } = require('../db/connection');

const upsertHashtag = async (name, normalizedName) => {
	const connection = getConnection();
	const [result] = await connection.execute(
		`INSERT INTO hashtags (name, normalizedName)
		 VALUES (?, ?)
		 ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
		[name, normalizedName],
	);
	return result.insertId;
};

const linkPostHashtags = async (postId, hashtagIds) => {
	if (!Array.isArray(hashtagIds) || hashtagIds.length === 0) return;
	const connection = getConnection();
	for (const hashtagId of hashtagIds) {
		await connection.execute(
			'INSERT IGNORE INTO post_hashtags (postId, hashtagId) VALUES (?, ?)',
			[postId, hashtagId],
		);
	}
};

const findByNormalizedName = async (normalizedName) => {
	const connection = getConnection();
	const [rows] = await connection.execute(
		`SELECT
			h.id,
			h.name,
			h.normalizedName,
			COUNT(DISTINCT ph.postId) AS postCount
		 FROM hashtags h
		 LEFT JOIN post_hashtags ph ON ph.hashtagId = h.id
		 WHERE h.normalizedName = ?
		 GROUP BY h.id, h.name, h.normalizedName
		 LIMIT 1`,
		[normalizedName],
	);
	return rows[0] || null;
};

const suggestHashtags = async (normalizedQuery, limit = 8) => {
	const connection = getConnection();
	const limitInt = Number(limit) || 8;

	if (!normalizedQuery) {
		const [rows] = await connection.query(
			`SELECT
				h.id,
				h.name,
				h.normalizedName,
				COUNT(DISTINCT ph.postId) AS postCount
			 FROM hashtags h
			 INNER JOIN post_hashtags ph ON ph.hashtagId = h.id
			 GROUP BY h.id, h.name, h.normalizedName
			 HAVING postCount > 0
			 ORDER BY postCount DESC, MAX(ph.createdAt) DESC, h.name ASC
			 LIMIT ?`,
			[limitInt],
		);
		return rows;
	}

	const prefixPattern = `${normalizedQuery}%`;
	const containsPattern = `%${normalizedQuery}%`;
	const [rows] = await connection.query(
		`SELECT
			h.id,
			h.name,
			h.normalizedName,
			COUNT(DISTINCT ph.postId) AS postCount
		 FROM hashtags h
		 INNER JOIN post_hashtags ph ON ph.hashtagId = h.id
		 WHERE h.normalizedName LIKE ?
		 GROUP BY h.id, h.name, h.normalizedName
		 HAVING postCount > 0
		 ORDER BY
			CASE WHEN h.normalizedName = ? THEN 0 WHEN h.normalizedName LIKE ? THEN 1 ELSE 2 END ASC,
			postCount DESC,
			h.name ASC
		 LIMIT ?`,
		[containsPattern, normalizedQuery, prefixPattern, limitInt],
	);
	return rows;
};

const getTrendingHashtags = async (limit = 10, days = 7) => {
	const connection = getConnection();
	const limitInt = Number(limit) || 10;
	const daysInt = Number(days) || 7;

	const [rows] = await connection.query(
		`SELECT
			h.id,
			h.name,
			h.normalizedName,
			COUNT(DISTINCT ph.postId) AS postCount,
			COUNT(DISTINCT CASE WHEN p.createdAt >= NOW() - INTERVAL ? DAY THEN ph.postId END) AS recentPostCount,
			MAX(p.createdAt) AS lastUsedAt
		 FROM hashtags h
		 INNER JOIN post_hashtags ph ON ph.hashtagId = h.id
		 INNER JOIN posts p ON p.id = ph.postId
		 GROUP BY h.id, h.name, h.normalizedName
		 HAVING postCount > 0
		 ORDER BY recentPostCount DESC, postCount DESC, lastUsedAt DESC
		 LIMIT ?`,
		[daysInt, limitInt],
	);
	return rows;
};

module.exports = {
	upsertHashtag,
	linkPostHashtags,
	findByNormalizedName,
	suggestHashtags,
	getTrendingHashtags,
};
