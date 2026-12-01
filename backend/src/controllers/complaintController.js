const complaintService = require('../services/complaintService');

const createComplaint = async (req, res) => {
	try {
		const { orderId, reason, requestedResolution, description, images, video } = req.body;
		const { complaint } = await complaintService.createComplaintService({
			userId: req.userId,
			orderId,
			reason,
			requestedResolution,
			description,
			images,
			video,
		});
		res.status(201).json({
			message: 'Gửi khiếu nại thành công. StoryVerse sẽ kiểm tra và phản hồi sớm nhất.',
			complaint,
		});
	} catch (error) {
		const status = error.status || 500;
		if (status >= 500) {
			console.error('Create Complaint Error:', error);
		}
		res.status(status).json({
			message: error.error || 'Lỗi server khi gửi khiếu nại',
		});
	}
};

const createRechargeComplaint = async (req, res) => {
	try {
		const {
			transactionId,
			transactionCode,
			packId,
			rechargeAmount,
			reason,
			requestedResolution,
			description,
			images,
			video,
		} = req.body;
		const { complaint } = await complaintService.createRechargeComplaintService({
			userId: req.userId,
			transactionId,
			transactionCode,
			packId,
			rechargeAmount,
			reason,
			requestedResolution,
			description,
			images,
			video,
		});
		res.status(201).json({
			message: 'Gửi khiếu nại nạp xu thành công. StoryVerse sẽ đối soát và phản hồi sớm nhất.',
			complaint,
		});
	} catch (error) {
		const status = error.status || 500;
		if (status >= 500) {
			console.error('Create Recharge Complaint Error:', error);
		}
		res.status(status).json({
			message: error.error || 'Lỗi server khi gửi khiếu nại nạp xu',
		});
	}
};

const getMyRechargeComplaints = async (req, res) => {
	try {
		const complaints = await complaintService.getMyRechargeComplaintsService({
			userId: req.userId,
		});
		res.json({ complaints });
	} catch (error) {
		console.error('Get My Recharge Complaints Error:', error);
		res.status(500).json({ message: 'Lỗi server khi tải danh sách khiếu nại nạp xu' });
	}
};

const getComplaintByOrder = async (req, res) => {
	try {
		const { orderId } = req.params;
		const { complaint } = await complaintService.getComplaintByOrderService({
			orderId,
			userId: req.userId,
		});
		res.json({ complaint });
	} catch (error) {
		const status = error.status || 500;
		if (status >= 500) {
			console.error('Get Complaint By Order Error:', error);
		}
		res.status(status).json({
			message: error.error || 'Lỗi server khi tải thông tin khiếu nại',
		});
	}
};

const getAllComplaints = async (req, res) => {
	try {
		const complaints = await complaintService.getAllComplaintsService();
		res.json(complaints);
	} catch (error) {
		console.error('Get All Complaints Error:', error);
		res.status(500).json({ message: 'Lỗi server khi tải danh sách khiếu nại' });
	}
};

const adminReplyComplaint = async (req, res) => {
	try {
		const { id } = req.params;
		const { adminReply, status, resolutionType, compensateCoins } = req.body;
		const { complaint, creditedCoinsNow } = await complaintService.adminReplyComplaintService({
			id,
			adminId: req.userId,
			adminReply,
			status,
			resolutionType,
			compensateCoins,
		});

		res.json({
			message:
				creditedCoinsNow > 0
					? `Đã xử lý khiếu nại, cộng bù +${creditedCoinsNow.toLocaleString('vi-VN')} Xu và gửi thông báo cho khách hàng.`
					: 'Đã cập nhật xử lý khiếu nại và gửi thông báo cho khách hàng.',
			complaint,
			creditedCoinsNow,
		});
	} catch (error) {
		const status = error.status || 500;
		if (status >= 500) {
			console.error('Admin Reply Complaint Error:', error);
		}
		res.status(status).json({
			message: error.error || 'Lỗi server khi cập nhật khiếu nại',
		});
	}
};

module.exports = {
	createComplaint,
	createRechargeComplaint,
	getMyRechargeComplaints,
	getComplaintByOrder,
	adminReplyComplaint,
	getAllComplaints,
};
