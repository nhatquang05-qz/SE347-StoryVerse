const express = require('express');
const router = express.Router();
const {
	getChapterNotes,
	getUserNotes,
	createNote,
	deleteNote,
	getReadingStreak,
	claimChapterCompleteReward,
} = require('../controllers/readerController');
const { authenticateToken } = require('../middleware/authMiddleware');

router.get('/notes', authenticateToken, getUserNotes);
router.get('/notes/:comicId/:chapterId', authenticateToken, getChapterNotes);
router.post('/notes', authenticateToken, createNote);
router.delete('/notes/:noteId', authenticateToken, deleteNote);

router.get('/streak', authenticateToken, getReadingStreak);
router.post('/complete-chapter', authenticateToken, claimChapterCompleteReward);

module.exports = router;
