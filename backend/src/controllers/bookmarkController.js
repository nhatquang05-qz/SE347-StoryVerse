const bookmarkService = require('../services/bookmarkService');

const getBookmarks = async (req, res) => {
	try {
		const bookmarks = await bookmarkService.getBookmarksService(req.userId);
		res.json(bookmarks);
	} catch (error) {
		const status = error.status || 500;
		console.error('Get bookmarks error:', error);
		res.status(status).json({ error: error.error || 'Failed to fetch bookmarks' });
	}
};

const getComicBookmark = async (req, res) => {
	try {
		const data = await bookmarkService.getComicBookmarkService(req.userId, req.params.comicId);
		res.json(data);
	} catch (error) {
		const status = error.status || 500;
		console.error('Get comic bookmark error:', error);
		res.status(status).json({ error: error.error || 'Failed to fetch comic bookmark' });
	}
};

const saveBookmark = async (req, res) => {
	try {
		const data = await bookmarkService.saveBookmarkService(req.userId, req.body);
		res.json(data);
	} catch (error) {
		const status = error.status || 500;
		console.error('Save bookmark error:', error);
		res.status(status).json({ error: error.error || 'Failed to save bookmark' });
	}
};

const deleteBookmark = async (req, res) => {
	try {
		const data = await bookmarkService.deleteBookmarkService(req.userId, req.params.comicId);
		res.json(data);
	} catch (error) {
		const status = error.status || 500;
		console.error('Delete bookmark error:', error);
		res.status(status).json({ error: error.error || 'Failed to delete bookmark' });
	}
};

module.exports = {
	getBookmarks,
	getComicBookmark,
	saveBookmark,
	deleteBookmark,
};
