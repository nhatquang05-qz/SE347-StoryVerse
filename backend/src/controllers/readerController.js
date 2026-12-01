const readerService = require('../services/readerService');

const getChapterNotes = async (req, res) => {
	try {
		const { comicId, chapterId } = req.params;
		const notes = await readerService.getChapterNotesService(req.userId, comicId, chapterId);
		res.json(notes);
	} catch (error) {
		const status = error.status || 500;
		console.error('Get chapter notes error:', error);
		res.status(status).json({ error: error.error || 'Không thể tải ghi chú chương.' });
	}
};

const getUserNotes = async (req, res) => {
	try {
		const notes = await readerService.getUserNotesService(req.userId);
		res.json(notes);
	} catch (error) {
		const status = error.status || 500;
		console.error('Get user notes error:', error);
		res.status(status).json({ error: error.error || 'Không thể tải danh sách ghi chú.' });
	}
};

const createNote = async (req, res) => {
	try {
		const note = await readerService.createNoteService(req.userId, req.body);
		res.status(201).json(note);
	} catch (error) {
		const status = error.status || 500;
		console.error('Create note error:', error);
		res.status(status).json({ error: error.error || 'Không thể lưu ghi chú.' });
	}
};

const deleteNote = async (req, res) => {
	try {
		const result = await readerService.deleteNoteService(req.userId, req.params.noteId);
		res.json(result);
	} catch (error) {
		const status = error.status || 500;
		console.error('Delete note error:', error);
		res.status(status).json({ error: error.error || 'Không thể xoá ghi chú.' });
	}
};

const getReadingStreak = async (req, res) => {
	try {
		const streak = await readerService.getReadingStreakService(req.userId);
		res.json(streak);
	} catch (error) {
		const status = error.status || 500;
		console.error('Get reading streak error:', error);
		res.status(status).json({ error: error.error || 'Không thể tải chuỗi ngày đọc.' });
	}
};

const claimChapterCompleteReward = async (req, res) => {
	try {
		const result = await readerService.claimChapterCompleteRewardService(req.userId, req.body);
		res.json(result);
	} catch (error) {
		const status = error.status || 500;
		console.error('Claim chapter complete reward error:', error);
		res.status(status).json({ error: error.error || 'Không thể nhận thưởng hoàn thành chương.' });
	}
};

module.exports = {
	getChapterNotes,
	getUserNotes,
	createNote,
	deleteNote,
	getReadingStreak,
	claimChapterCompleteReward,
};
