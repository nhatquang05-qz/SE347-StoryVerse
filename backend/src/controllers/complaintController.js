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
		const { adminReply, status, resolutionType } = req.body;
		const { complaint } = await complaintService.adminReplyComplaintService({
			id,
			adminId: req.userId,
			adminReply,
			status,
			resolutionType,
		});

		res.json({
			message: 'Đã cập nhật xử lý khiếu nại và gửi thông báo cho khách hàng.',
			complaint,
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
	getComplaintByOrder,
	adminReplyComplaint,
	getAllComplaints,
};
