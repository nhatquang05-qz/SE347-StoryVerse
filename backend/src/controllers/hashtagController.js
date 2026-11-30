const hashtagService = require('../services/hashtagService');

const suggestHashtags = async (req, res) => {
	try {
		const { q = '', limit = 8 } = req.query;
		const data = await hashtagService.suggestHashtags(q, limit);
		res.json(data);
	} catch (error) {
		const status = error.status || 500;
		console.error('Suggest hashtags error:', error);
		res.status(status).json({ error: error.error || 'Không thể lấy gợi ý hashtag' });
	}
};

const getTrendingHashtags = async (req, res) => {
	try {
		const { limit = 10, days = 7 } = req.query;
		const data = await hashtagService.getTrendingHashtags(limit, days);
		res.json(data);
	} catch (error) {
		const status = error.status || 500;
		console.error('Get trending hashtags error:', error);
		res.status(status).json({ error: error.error || 'Không thể lấy danh sách hashtag thịnh hành' });
	}
};

module.exports = {
	suggestHashtags,
	getTrendingHashtags,
};
