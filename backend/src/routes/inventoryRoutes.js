const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
const { authenticateAdmin } = require('../middleware/authMiddleware');

router.get('/', authenticateAdmin, inventoryController.getInventoryOverview);
router.post('/import', authenticateAdmin, inventoryController.importStock);
router.post('/adjust', authenticateAdmin, inventoryController.adjustStock);
router.get('/transactions', authenticateAdmin, inventoryController.getInventoryTransactions);
router.post('/release-expired', authenticateAdmin, inventoryController.releaseExpiredOrders);

module.exports = router;
