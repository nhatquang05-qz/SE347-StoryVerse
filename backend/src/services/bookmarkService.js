const bookmarkModel = require('../models/bookmarkModel');

const parsePositiveInt = (value) => {
	const num = Number(value);
	if (!Number.isInteger(num) || num <= 0) {
		return null;
	}
	return num;
};

const formatBookmarkRow = (row) => {
	if (!row) return null;
	const totalPages = Math.max(1, Number(row.totalPages) || 1);
	const lastReadPage = Math.min(totalPages, Math.max(1, Number(row.lastReadPage) || 1));

	return {
		comicId: Number(row.comicId),
		comicTitle: row.comicTitle,
		comicAuthor: row.comicAuthor || '',
		coverImageUrl: row.coverImageUrl,
		comicStatus: row.comicStatus || 'Ongoing',
		lastReadChapterId: Number(row.lastReadChapterId),
		chapterNumber: parseFloat(String(row.chapterNumber)),
		chapterTitle: row.chapterTitle || '',
		lastReadPage,
		totalPages,
		totalChapters: Number(row.totalChapters) || 0,
		updatedAt: row.updatedAt,
	};
};

const getBookmarksService = async (userId) => {
	const rows = await bookmarkModel.getUserBookmarksRaw(userId);
	return rows.map(formatBookmarkRow);
};

const getComicBookmarkService = async (userId, comicIdRaw) => {
	const comicId = parsePositiveInt(comicIdRaw);
	if (!comicId) {
		throw { status: 400, error: 'ID truyện không hợp lệ.' };
	}

	const row = await bookmarkModel.getUserBookmarkByComicRaw(userId, comicId);
	return { bookmark: formatBookmarkRow(row) };
};

const saveBookmarkService = async (userId, payload) => {
	const comicId = parsePositiveInt(payload?.comicId);
	const chapterId = parsePositiveInt(payload?.chapterId);
	const rawPage = parsePositiveInt(payload?.pageNumber) || 1;
	const rawTotal = parsePositiveInt(payload?.totalPages) || rawPage;

	if (!comicId || !chapterId) {
		throw { status: 400, error: 'Thiếu hoặc sai định dạng comicId / chapterId.' };
	}

	const chapter = await bookmarkModel.findChapterForComic(comicId, chapterId);
	if (!chapter) {
		throw { status: 404, error: 'Không tìm thấy chương thuộc truyện này.' };
	}

	const safeTotalPages = Math.max(1, rawTotal);
	const safePageNumber = Math.min(safeTotalPages, Math.max(1, rawPage));

	await bookmarkModel.upsertBookmarkRaw(
		userId,
		comicId,
		chapterId,
		safePageNumber,
		safeTotalPages,
	);

	const savedRow = await bookmarkModel.getUserBookmarkByComicRaw(userId, comicId);
	return { bookmark: formatBookmarkRow(savedRow) };
};

const deleteBookmarkService = async (userId, comicIdRaw) => {
	const comicId = parsePositiveInt(comicIdRaw);
	if (!comicId) {
		throw { status: 400, error: 'ID truyện không hợp lệ.' };
	}

	const result = await bookmarkModel.deleteBookmarkRaw(userId, comicId);
	return { deleted: result.affectedRows > 0 };
};

module.exports = {
	getBookmarksService,
	getComicBookmarkService,
	saveBookmarkService,
	deleteBookmarkService,
};
