const express = require('express');
const router = express.Router();
const complaintController = require('../controllers/complaintController');
const { authenticateToken, authenticateAdmin } = require('../middleware/authMiddleware');

router.post('/create', authenticateToken, complaintController.createComplaint);
router.post('/recharge/create', authenticateToken, complaintController.createRechargeComplaint);
router.get('/recharge/my', authenticateToken, complaintController.getMyRechargeComplaints);
router.get('/order/:orderId', authenticateToken, complaintController.getComplaintByOrder);
router.put('/reply/:id', authenticateAdmin, complaintController.adminReplyComplaint);
router.get('/all', authenticateAdmin, complaintController.getAllComplaints);

module.exports = router;
