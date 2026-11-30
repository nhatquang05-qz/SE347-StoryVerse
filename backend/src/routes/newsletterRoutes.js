const express = require('express');
const router = express.Router();
const newsletterController = require('../controllers/newsletterController');
const { authenticateAdmin } = require('../middleware/authMiddleware');

router.post('/subscribe', newsletterController.subscribe);
router.get('/stats', authenticateAdmin, newsletterController.getStats);
router.post('/broadcast', authenticateAdmin, newsletterController.sendBroadcast);

module.exports = router;
