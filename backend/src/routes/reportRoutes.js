const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { authenticateToken, authenticateAdmin } = require('../middleware/authMiddleware');

router.post('/', authenticateToken, reportController.createReport);
router.get('/pending', authenticateAdmin, reportController.getPendingReports);
router.delete('/:reportId', authenticateAdmin, reportController.deleteContent);
router.post('/:reportId/ban', authenticateAdmin, reportController.banUserAndDeleteContent);
router.post('/:reportId/dismiss', authenticateAdmin, reportController.dismissReport);

module.exports = router;
