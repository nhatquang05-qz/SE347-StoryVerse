const express = require('express');
const router = express.Router();
const {
	getBookmarks,
	getComicBookmark,
	saveBookmark,
	deleteBookmark,
} = require('../controllers/bookmarkController');
const { authenticateToken } = require('../middleware/authMiddleware');

router.use(authenticateToken);

router.get('/', getBookmarks);
router.get('/:comicId', getComicBookmark);
router.put('/', saveBookmark);
router.delete('/:comicId', deleteBookmark);

module.exports = router;
