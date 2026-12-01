const { getConnection } = require('../db/connection');

const getNotesByChapter = async (userId, comicId, chapterId) => {
	const connection = getConnection();
	const [rows] = await connection.execute(
		`SELECT id, userId, comicId, chapterId, pageNumber, note, createdAt, updatedAt
		 FROM user_reading_notes
		 WHERE userId = ? AND comicId = ? AND chapterId = ?
		 ORDER BY pageNumber ASC, createdAt DESC`,
		[userId, comicId, chapterId],
	);
	return rows;
};

const getAllUserNotes = async (userId, limit = 50) => {
	const connection = getConnection();
	const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 50, 1), 100);
	const [rows] = await connection.execute(
		`SELECT n.id, n.userId, n.comicId, n.chapterId, n.pageNumber, n.note, n.createdAt, n.updatedAt,
		        c.title AS comicTitle, c.coverImageUrl,
		        ch.chapterNumber, ch.title AS chapterTitle
		 FROM user_reading_notes n
		 JOIN comics c ON n.comicId = c.id
		 JOIN chapters ch ON n.chapterId = ch.id
		 WHERE n.userId = ?
		 ORDER BY n.updatedAt DESC
		 LIMIT ${safeLimit}`,
		[userId],
	);
	return rows;
};

const createNote = async (userId, comicId, chapterId, pageNumber, note) => {
	const connection = getConnection();
	const [result] = await connection.execute(
		`INSERT INTO user_reading_notes (userId, comicId, chapterId, pageNumber, note)
		 VALUES (?, ?, ?, ?, ?)`,
		[userId, comicId, chapterId, pageNumber, note],
	);
	const [rows] = await connection.execute(
		`SELECT id, userId, comicId, chapterId, pageNumber, note, createdAt, updatedAt
		 FROM user_reading_notes
		 WHERE id = ?`,
		[result.insertId],
	);
	return rows[0] || null;
};

const deleteNote = async (userId, noteId) => {
	const connection = getConnection();
	const [result] = await connection.execute(
		'DELETE FROM user_reading_notes WHERE id = ? AND userId = ?',
		[noteId, userId],
	);
	return result.affectedRows > 0;
};

const findTodayChapterReward = async (userId, chapterId, rewardDate) => {
	const connection = getConnection();
	const [rows] = await connection.execute(
		`SELECT id, expGained, coinsGained, createdAt
		 FROM user_chapter_rewards
		 WHERE userId = ? AND chapterId = ? AND rewardDate = ?`,
		[userId, chapterId, rewardDate],
	);
	return rows[0] || null;
};

const countTodayRewards = async (userId, rewardDate) => {
	const connection = getConnection();
	const [rows] = await connection.execute(
		`SELECT COUNT(*) AS count
		 FROM user_chapter_rewards
		 WHERE userId = ? AND rewardDate = ?`,
		[userId, rewardDate],
	);
	return Number(rows[0]?.count || 0);
};

const insertChapterReward = async (userId, comicId, chapterId, rewardDate, expGained, coinsGained) => {
	const connection = getConnection();
	await connection.execute(
		`INSERT INTO user_chapter_rewards (userId, comicId, chapterId, rewardDate, expGained, coinsGained)
		 VALUES (?, ?, ?, ?, ?, ?)`,
		[userId, comicId, chapterId, rewardDate, expGained, coinsGained],
	);
};

const getReadingStreak = async (userId) => {
	const connection = getConnection();
	const [rows] = await connection.execute(
		`SELECT userId, currentStreak, longestStreak,
		        DATE_FORMAT(lastReadDate, '%Y-%m-%d') AS lastReadDate,
		        totalChaptersCompleted, updatedAt
		 FROM user_reading_streaks
		 WHERE userId = ?`,
		[userId],
	);
	return rows[0] || null;
};

const upsertReadingStreak = async (
	userId,
	currentStreak,
	longestStreak,
	lastReadDate,
	totalChaptersCompleted,
) => {
	const connection = getConnection();
	await connection.execute(
		`INSERT INTO user_reading_streaks (userId, currentStreak, longestStreak, lastReadDate, totalChaptersCompleted)
		 VALUES (?, ?, ?, ?, ?)
		 ON DUPLICATE KEY UPDATE
		   currentStreak = VALUES(currentStreak),
		   longestStreak = VALUES(longestStreak),
		   lastReadDate = VALUES(lastReadDate),
		   totalChaptersCompleted = VALUES(totalChaptersCompleted)`,
		[userId, currentStreak, longestStreak, lastReadDate, totalChaptersCompleted],
	);
};

module.exports = {
	getNotesByChapter,
	getAllUserNotes,
	createNote,
	deleteNote,
	findTodayChapterReward,
	countTodayRewards,
	insertChapterReward,
	getReadingStreak,
	upsertReadingStreak,
};
