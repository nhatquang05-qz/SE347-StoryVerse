const { getConnection } = require('../db/connection');

const BOOKMARK_SELECT_COLUMNS = `
	SELECT
		ub.comicId,
		ub.lastReadChapterId,
		ub.lastReadPage,
		ub.totalPages,
		ub.updatedAt,
		c.title AS comicTitle,
		c.author AS comicAuthor,
		c.coverImageUrl,
		c.status AS comicStatus,
		ch.chapterNumber,
		ch.title AS chapterTitle,
		(SELECT COUNT(id) FROM chapters WHERE comicId = c.id) AS totalChapters
	FROM user_bookmarks ub
	JOIN comics c ON ub.comicId = c.id
	JOIN chapters ch ON ub.lastReadChapterId = ch.id
`;

const getUserBookmarksRaw = async (userId) => {
	const connection = getConnection();
	const [rows] = await connection.execute(
		`${BOOKMARK_SELECT_COLUMNS}
		WHERE ub.userId = ? AND c.isDigital = 1
		ORDER BY ub.updatedAt DESC`,
		[userId],
	);
	return rows;
};

const getUserBookmarkByComicRaw = async (userId, comicId) => {
	const connection = getConnection();
	const [rows] = await connection.execute(
		`${BOOKMARK_SELECT_COLUMNS}
		WHERE ub.userId = ? AND ub.comicId = ? AND c.isDigital = 1
		LIMIT 1`,
		[userId, comicId],
	);
	return rows[0] || null;
};

const findChapterForComic = async (comicId, chapterId) => {
	const connection = getConnection();
	const [rows] = await connection.execute(
		`SELECT ch.id, ch.comicId, ch.chapterNumber, ch.title
		FROM chapters ch
		JOIN comics c ON ch.comicId = c.id
		WHERE ch.id = ? AND ch.comicId = ? AND c.isDigital = 1
		LIMIT 1`,
		[chapterId, comicId],
	);
	return rows[0] || null;
};

const upsertBookmarkRaw = async (userId, comicId, chapterId, pageNumber, totalPages) => {
	const connection = getConnection();
	const [result] = await connection.execute(
		`INSERT INTO user_bookmarks (userId, comicId, lastReadChapterId, lastReadPage, totalPages)
		VALUES (?, ?, ?, ?, ?)
		ON DUPLICATE KEY UPDATE
			lastReadChapterId = VALUES(lastReadChapterId),
			lastReadPage = VALUES(lastReadPage),
			totalPages = VALUES(totalPages),
			updatedAt = CURRENT_TIMESTAMP`,
		[userId, comicId, chapterId, pageNumber, totalPages],
	);
	return result;
};

const deleteBookmarkRaw = async (userId, comicId) => {
	const connection = getConnection();
	const [result] = await connection.execute(
		'DELETE FROM user_bookmarks WHERE userId = ? AND comicId = ?',
		[userId, comicId],
	);
	return result;
};

module.exports = {
	getUserBookmarksRaw,
	getUserBookmarkByComicRaw,
	findChapterForComic,
	upsertBookmarkRaw,
	deleteBookmarkRaw,
};
