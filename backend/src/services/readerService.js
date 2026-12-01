const readerModel = require('../models/readerModel');
const rewardService = require('./rewardService');

const MAX_NOTE_LENGTH = 500;
const MIN_READ_RATIO = 0.8;
const MIN_READ_SECONDS = 10;
const MAX_DAILY_REWARD_CHAPTERS = 10;

const getLocalDateString = (date = new Date()) => {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, '0');
	const day = String(date.getDate()).padStart(2, '0');
	return `${year}-${month}-${day}`;
};

const getYesterdayDateString = () => {
	const d = new Date();
	d.setDate(d.getDate() - 1);
	return getLocalDateString(d);
};

const parsePositiveInt = (value) => {
	const parsed = parseInt(value, 10);
	return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
};

const getChapterNotesService = async (userId, comicId, chapterId) => {
	const parsedComicId = parsePositiveInt(comicId);
	const parsedChapterId = parsePositiveInt(chapterId);
	if (!parsedComicId || !parsedChapterId) {
		throw { status: 400, error: 'Thông tin truyện hoặc chương không hợp lệ.' };
	}
	return readerModel.getNotesByChapter(userId, parsedComicId, parsedChapterId);
};

const getUserNotesService = async (userId) => {
	return readerModel.getAllUserNotes(userId, 60);
};

const createNoteService = async (userId, { comicId, chapterId, pageNumber, note }) => {
	const parsedComicId = parsePositiveInt(comicId);
	const parsedChapterId = parsePositiveInt(chapterId);
	const parsedPage = parsePositiveInt(pageNumber);
	const trimmedNote = typeof note === 'string' ? note.trim() : '';

	if (!parsedComicId || !parsedChapterId || !parsedPage) {
		throw { status: 400, error: 'Thông tin trang ghi chú không hợp lệ.' };
	}
	if (!trimmedNote) {
		throw { status: 400, error: 'Nội dung ghi chú không được để trống.' };
	}
	if (trimmedNote.length > MAX_NOTE_LENGTH) {
		throw { status: 400, error: `Ghi chú tối đa ${MAX_NOTE_LENGTH} ký tự.` };
	}

	return readerModel.createNote(userId, parsedComicId, parsedChapterId, parsedPage, trimmedNote);
};

const deleteNoteService = async (userId, noteId) => {
	const parsedNoteId = parsePositiveInt(noteId);
	if (!parsedNoteId) {
		throw { status: 400, error: 'ID ghi chú không hợp lệ.' };
	}
	const deleted = await readerModel.deleteNote(userId, parsedNoteId);
	if (!deleted) {
		throw { status: 404, error: 'Không tìm thấy ghi chú để xoá.' };
	}
	return { success: true, id: parsedNoteId };
};

const getReadingStreakService = async (userId) => {
	const streak = await readerModel.getReadingStreak(userId);
	if (!streak) {
		return {
			currentStreak: 0,
			longestStreak: 0,
			lastReadDate: null,
			totalChaptersCompleted: 0,
		};
	}

	const today = getLocalDateString();
	const yesterday = getYesterdayDateString();
	const isActive = streak.lastReadDate === today || streak.lastReadDate === yesterday;

	return {
		currentStreak: isActive ? Number(streak.currentStreak) : 0,
		longestStreak: Number(streak.longestStreak),
		lastReadDate: streak.lastReadDate,
		totalChaptersCompleted: Number(streak.totalChaptersCompleted),
	};
};

const claimChapterCompleteRewardService = async (
	userId,
	{ comicId, chapterId, pagesRead, totalPages, readingSeconds },
) => {
	const parsedComicId = parsePositiveInt(comicId);
	const parsedChapterId = parsePositiveInt(chapterId);
	const parsedPagesRead = parsePositiveInt(pagesRead);
	const parsedTotalPages = parsePositiveInt(totalPages);
	const parsedSeconds = Number(readingSeconds) || 0;

	if (!parsedComicId || !parsedChapterId || !parsedPagesRead || !parsedTotalPages) {
		throw { status: 400, error: 'Dữ liệu tiến độ đọc không hợp lệ.' };
	}

	const readRatio = parsedPagesRead / parsedTotalPages;
	if (readRatio < MIN_READ_RATIO || parsedSeconds < MIN_READ_SECONDS) {
		return {
			eligible: false,
			alreadyClaimed: false,
			message: 'Hãy đọc ít nhất 80% số trang để nhận thưởng chương.',
		};
	}

	const today = getLocalDateString();
	const yesterday = getYesterdayDateString();

	const existingToday = await readerModel.findTodayChapterReward(userId, parsedChapterId, today);
	if (existingToday) {
		const streak = await getReadingStreakService(userId);
		return {
			eligible: true,
			alreadyClaimed: true,
			streak,
		};
	}

	const todayCount = await readerModel.countTodayRewards(userId, today);
	if (todayCount >= MAX_DAILY_REWARD_CHAPTERS) {
		const streak = await getReadingStreakService(userId);
		return {
			eligible: true,
			alreadyClaimed: true,
			dailyLimitReached: true,
			streak,
		};
	}

	const prevStreak = await readerModel.getReadingStreak(userId);
	let nextCurrentStreak = 1;
	let nextLongestStreak = 1;
	let nextTotalCompleted = 1;
	let isFirstReadToday = true;

	if (prevStreak) {
		nextTotalCompleted = Number(prevStreak.totalChaptersCompleted || 0) + 1;
		if (prevStreak.lastReadDate === today) {
			nextCurrentStreak = Math.max(1, Number(prevStreak.currentStreak || 1));
			isFirstReadToday = false;
		} else if (prevStreak.lastReadDate === yesterday) {
			nextCurrentStreak = Number(prevStreak.currentStreak || 0) + 1;
		} else {
			nextCurrentStreak = 1;
		}
		nextLongestStreak = Math.max(Number(prevStreak.longestStreak || 0), nextCurrentStreak);
	}

	const baseCoins = 5;
	const streakBonusCoins = isFirstReadToday && nextCurrentStreak >= 3 ? 5 : 0;
	const coinsGained = baseCoins + streakBonusCoins;
	const expUnits = Math.min(Math.max(parsedTotalPages, 5), 25);

	await readerModel.insertChapterReward(
		userId,
		parsedComicId,
		parsedChapterId,
		today,
		expUnits,
		coinsGained,
	);
	await readerModel.upsertReadingStreak(
		userId,
		nextCurrentStreak,
		nextLongestStreak,
		today,
		nextTotalCompleted,
	);

	const expResult = await rewardService.addExpService(userId, {
		amount: expUnits,
		source: 'reading',
		coinIncrease: coinsGained,
	});

	return {
		eligible: true,
		alreadyClaimed: false,
		expUnits,
		coinsGained,
		streakBonusCoins,
		level: expResult.level,
		exp: expResult.exp,
		coinBalance: expResult.coinBalance,
		levelUpOccurred: expResult.levelUpOccurred,
		streak: {
			currentStreak: nextCurrentStreak,
			longestStreak: nextLongestStreak,
			lastReadDate: today,
			totalChaptersCompleted: nextTotalCompleted,
		},
	};
};

module.exports = {
	getChapterNotesService,
	getUserNotesService,
	createNoteService,
	deleteNoteService,
	getReadingStreakService,
	claimChapterCompleteRewardService,
};
