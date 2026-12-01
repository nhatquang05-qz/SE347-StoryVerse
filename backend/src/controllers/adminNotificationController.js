const adminNotificationService = require('../services/adminNotificationService');

const getNotificationsSummary = async (req, res) => {
	try {
		const data = await adminNotificationService.getAdminNotificationsSummary();
		res.json(data);
	} catch (error) {
		const status = error.status || 500;
		console.error('Admin notifications summary error:', error);
		res.status(status).json({
			error: error.error || 'Failed to fetch admin notifications summary',
		});
	}
};

module.exports = {
	getNotificationsSummary,
};
