const inventoryService = require('../services/inventoryService');

const getInventoryOverview = async (req, res) => {
	try {
		const { search = '', stockStatus = 'ALL' } = req.query;
		const data = await inventoryService.getInventoryOverviewService({ search, stockStatus });
		res.json(data);
	} catch (error) {
		const status = error.status || 500;
		console.error('Inventory overview error:', error);
		res.status(status).json({ error: error.error || 'Không thể tải dữ liệu kho hàng.' });
	}
};

const importStock = async (req, res) => {
	try {
		const result = await inventoryService.importStockService(req.userId, req.body);
		res.status(201).json(result);
	} catch (error) {
		const status = error.status || 500;
		console.error('Import stock error:', error);
		res.status(status).json({ error: error.error || 'Không thể nhập hàng vào kho.' });
	}
};

const adjustStock = async (req, res) => {
	try {
		const result = await inventoryService.adjustStockService(req.userId, req.body);
		res.json(result);
	} catch (error) {
		const status = error.status || 500;
		console.error('Adjust stock error:', error);
		res.status(status).json({ error: error.error || 'Không thể điều chỉnh tồn kho.' });
	}
};

const getInventoryTransactions = async (req, res) => {
	try {
		const { page, limit, comicId, type } = req.query;
		const result = await inventoryService.getInventoryTransactionsService({
			page,
			limit,
			comicId,
			type,
		});
		res.json(result);
	} catch (error) {
		const status = error.status || 500;
		console.error('Inventory transactions error:', error);
		res.status(status).json({ error: error.error || 'Không thể tải lịch sử kho hàng.' });
	}
};

const releaseExpiredOrders = async (req, res) => {
	try {
		const result = await inventoryService.releaseExpiredPendingOrders();
		res.json({
			message:
				result.releasedCount > 0
					? `Đã giải phóng tồn kho từ ${result.releasedCount} đơn hàng quá hạn thanh toán.`
					: 'Không có đơn hàng quá hạn nào cần giải phóng.',
			...result,
		});
	} catch (error) {
		const status = error.status || 500;
		console.error('Release expired orders error:', error);
		res.status(status).json({ error: error.error || 'Không thể giải phóng đơn quá hạn.' });
	}
};

module.exports = {
	getInventoryOverview,
	importStock,
	adjustStock,
	getInventoryTransactions,
	releaseExpiredOrders,
};
