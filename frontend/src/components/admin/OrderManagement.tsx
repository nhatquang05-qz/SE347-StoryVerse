import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { FaEye, FaTimes, FaCheckDouble, FaTruck } from 'react-icons/fa';
import { useToast } from '../../contexts/ToastContext';
import ConfirmModal from '../popups/ConfirmModal';
import '../../assets/styles/OrderManagement.css';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

interface AdminOrder {
	id: number;
	userId: number;
	fullName: string;
	email?: string;
	phone: string;
	address?: string;
	totalAmount: number;
	status: string;
	stockReserved?: number;
	paymentFailureReason?: string | null;
	expiresAt?: string | null;
	paymentMethod: string;
	transactionCode?: string | null;
	createdAt: string;
}

interface AdminOrderItem {
	id: number;
	comicId: number;
	quantity: number;
	price: number;
	costPrice?: number;
	title: string;
	coverImageUrl: string;
	stockQuantity?: number;
}

const STATUS_FILTERS = [
	{ key: 'ALL', label: 'Tất cả' },
	{ key: 'PENDING', label: 'Chờ thanh toán' },
	{ key: 'PAID', label: 'Đã thanh toán' },
	{ key: 'SHIPPING', label: 'Đang giao' },
	{ key: 'COMPLETED', label: 'Hoàn thành' },
	{ key: 'PAYMENT_FAILED', label: 'Thanh toán thất bại' },
	{ key: 'CANCELLED', label: 'Đã hủy' },
] as const;

const OrderManagement: React.FC = () => {
	const [orders, setOrders] = useState<AdminOrder[]>([]);
	const [loading, setLoading] = useState(false);
	const [page, setPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);
	const [statusFilter, setStatusFilter] = useState<string>('ALL');

	const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
	const [orderItems, setOrderItems] = useState<AdminOrderItem[]>([]);
	const [showModal, setShowModal] = useState(false);

	const { showToast } = useToast();

	const [confirmModal, setConfirmModal] = useState<{
		isOpen: boolean;
		orderId: number | null;
		newStatus: string | null;
		title: string;
		message: string;
	}>({
		isOpen: false,
		orderId: null,
		newStatus: null,
		title: '',
		message: '',
	});

	const fetchOrders = useCallback(async () => {
		setLoading(true);
		const token = localStorage.getItem('storyverse_token');
		try {
			const res = await axios.get(
				`${API_BASE_URL}/orders/admin/all?page=${page}&limit=10&status=${statusFilter}`,
				{ headers: { Authorization: `Bearer ${token}` } },
			);
			setOrders(res.data.data || []);
			setTotalPages(res.data.pagination?.totalPages || 1);
		} catch (error) {
			console.error(error);
			showToast('Lỗi tải danh sách đơn hàng', 'error');
		} finally {
			setLoading(false);
		}
	}, [page, statusFilter, showToast]);

	useEffect(() => {
		void fetchOrders();
	}, [fetchOrders]);

	const handleStatusUpdateClick = (orderId: number, newStatus: string) => {
		let title = 'Xác nhận cập nhật';
		let message = `Bạn có chắc muốn chuyển đơn hàng #${orderId} sang trạng thái ${newStatus}?`;

		if (newStatus === 'COMPLETED') {
			title = 'Xác nhận Hoàn tất';
			message = `Xác nhận ĐÃ NHẬN TIỀN và HOÀN TẤT đơn hàng #${orderId}? Hành động này không thể hoàn tác.`;
		} else if (newStatus === 'CANCELLED') {
			title = 'Xác nhận Hủy đơn & Hoàn kho';
			message = `Bạn có chắc muốn HỦY đơn hàng #${orderId}? Số lượng truyện giấy của đơn sẽ được hoàn lại kho tự động.`;
		} else if (newStatus === 'DELIVERED') {
			title = 'Xác nhận Hàng đã tới';
			message = `Xác nhận đơn hàng #${orderId} ĐÃ TỚI NƠI (Shipper đã giao)? Khách hàng sẽ thấy nút "Đã nhận hàng".`;
		}

		setConfirmModal({
			isOpen: true,
			orderId,
			newStatus,
			title,
			message,
		});
	};

	const handleConfirmUpdate = async () => {
		const { orderId, newStatus } = confirmModal;
		if (!orderId || !newStatus) return;

		const token = localStorage.getItem('storyverse_token');
		try {
			const res = await axios.put(
				`${API_BASE_URL}/orders/admin/${orderId}/status`,
				{ status: newStatus },
				{ headers: { Authorization: `Bearer ${token}` } },
			);
			showToast(res.data?.message || 'Cập nhật trạng thái thành công!', 'success');
			void fetchOrders();

			if (selectedOrder && selectedOrder.id === orderId) {
				setShowModal(false);
			}
		} catch (error) {
			console.error(error);
			showToast('Lỗi cập nhật trạng thái', 'error');
		} finally {
			setConfirmModal((prev) => ({ ...prev, isOpen: false }));
		}
	};

	const viewDetails = async (order: AdminOrder) => {
		setSelectedOrder(order);
		const token = localStorage.getItem('storyverse_token');
		try {
			const res = await axios.get(`${API_BASE_URL}/orders/admin/${order.id}/items`, {
				headers: { Authorization: `Bearer ${token}` },
			});
			setOrderItems(res.data || []);
			setShowModal(true);
		} catch (error) {
			console.error(error);
			showToast('Lỗi tải chi tiết đơn hàng', 'error');
		}
	};

	const getStatusBadge = (status: string) => {
		switch (status) {
			case 'COMPLETED':
				return <span className="ordermgmt-badge ordermgmt-badge--success">Hoàn thành</span>;
			case 'PAID':
				return <span className="ordermgmt-badge ordermgmt-badge--info">Đã thanh toán</span>;
			case 'PENDING':
				return (
					<span className="ordermgmt-badge ordermgmt-badge--warning">Chờ thanh toán</span>
				);
			case 'SHIPPING':
				return <span className="ordermgmt-badge ordermgmt-badge--info">Đang giao</span>;
			case 'DELIVERED':
				return <span className="ordermgmt-badge ordermgmt-badge--success">Đã tới nơi</span>;
			case 'PAYMENT_FAILED':
				return (
					<span className="ordermgmt-badge ordermgmt-badge--danger">
						Thanh toán thất bại
					</span>
				);
			case 'CANCELLED':
				return <span className="ordermgmt-badge ordermgmt-badge--danger">Đã hủy</span>;
			default:
				return <span className="ordermgmt-badge ordermgmt-badge--secondary">{status}</span>;
		}
	};

	const getStockBadge = (order: AdminOrder) => {
		if (['CANCELLED', 'PAYMENT_FAILED'].includes(order.status)) {
			return (
				<span className="ordermgmt-stock-tag ordermgmt-stock-tag--released">
					Đã hoàn kho
				</span>
			);
		}
		if (Number(order.stockReserved) === 1) {
			return (
				<span className="ordermgmt-stock-tag ordermgmt-stock-tag--reserved">
					Đã trừ kho
				</span>
			);
		}
		return <span className="ordermgmt-stock-tag">—</span>;
	};

	return (
		<div className="ordermgmt-container">
			<div className="ordermgmt-header">
				<div>
					<h2 className="ordermgmt-title">Quản lý Đơn hàng</h2>
					<p className="ordermgmt-subtitle">
						Theo dõi trạng thái thanh toán, tồn kho giữ chỗ và xử lý đơn hàng.
					</p>
				</div>
			</div>

			<div className="ordermgmt-filters">
				{STATUS_FILTERS.map((item) => (
					<button
						key={item.key}
						type="button"
						className={`ordermgmt-filter-pill ${statusFilter === item.key ? 'is-active' : ''}`}
						onClick={() => {
							setStatusFilter(item.key);
							setPage(1);
						}}
					>
						{item.label}
					</button>
				))}
			</div>

			<div className="ordermgmt-table-wrapper">
				<table className="ordermgmt-table">
					<thead>
						<tr>
							<th>Mã giao dịch</th>
							<th>Khách hàng</th>
							<th>Tổng tiền</th>
							<th>Thanh toán</th>
							<th>Kho</th>
							<th>Ngày đặt</th>
							<th>Trạng thái</th>
							<th>Hành động</th>
						</tr>
					</thead>
					<tbody>
						{loading ? (
							<tr>
								<td colSpan={8} className="ordermgmt-empty">
									Đang tải đơn hàng...
								</td>
							</tr>
						) : orders.length === 0 ? (
							<tr>
								<td colSpan={8} className="ordermgmt-empty">
									Không có đơn hàng nào khớp bộ lọc.
								</td>
							</tr>
						) : (
							orders.map((order) => (
								<tr key={order.id}>
									<td>
										<span
											className={
												order.transactionCode
													? 'ordermgmt-trans-code'
													: 'ordermgmt-trans-placeholder'
											}
										>
											{order.transactionCode || `#${order.id}`}
										</span>
									</td>
									<td>
										<div className="ordermgmt-customer-info">
											<span className="ordermgmt-cust-name">
												{order.fullName}
											</span>
											<span className="ordermgmt-cust-phone">
												{order.phone}
											</span>
										</div>
									</td>
									<td className="ordermgmt-total-amount">
										{Number(order.totalAmount).toLocaleString('vi-VN')} đ
									</td>
									<td>
										<span
											className={`ordermgmt-pay-badge ${
												order.paymentMethod === 'COD'
													? 'ordermgmt-pay-badge--cod'
													: 'ordermgmt-pay-badge--online'
											}`}
										>
											{order.paymentMethod}
										</span>
									</td>
									<td>{getStockBadge(order)}</td>
									<td>
										{new Date(order.createdAt).toLocaleDateString('vi-VN')}
									</td>
									<td>
										<div className="ordermgmt-status-col">
											{getStatusBadge(order.status)}
											{order.paymentFailureReason && (
												<small
													className="ordermgmt-fail-reason"
													title={order.paymentFailureReason}
												>
													{order.paymentFailureReason}
												</small>
											)}
										</div>
									</td>
									<td>
										<div className="ordermgmt-action-buttons">
											<button
												type="button"
												onClick={() => void viewDetails(order)}
												className="ordermgmt-btn-icon ordermgmt-btn-view"
												title="Xem chi tiết"
											>
												<FaEye />
											</button>

											{order.status === 'SHIPPING' && (
												<button
													type="button"
													onClick={() =>
														handleStatusUpdateClick(
															order.id,
															'DELIVERED',
														)
													}
													className="ordermgmt-btn-icon ordermgmt-btn-ship"
													title="Xác nhận hàng đã tới nơi"
												>
													<FaTruck />
												</button>
											)}

											{order.paymentMethod === 'COD' &&
												!['COMPLETED', 'CANCELLED', 'PAYMENT_FAILED'].includes(
													order.status,
												) && (
													<button
														type="button"
														onClick={() =>
															handleStatusUpdateClick(
																order.id,
																'COMPLETED',
															)
														}
														className="ordermgmt-btn-icon ordermgmt-btn-complete"
														title="Xác nhận đã nhận tiền & Hoàn tất"
													>
														<FaCheckDouble />
													</button>
												)}

											{![
												'CANCELLED',
												'PAYMENT_FAILED',
												'COMPLETED',
												'DELIVERED',
											].includes(order.status) && (
												<button
													type="button"
													onClick={() =>
														handleStatusUpdateClick(
															order.id,
															'CANCELLED',
														)
													}
													className="ordermgmt-btn-icon ordermgmt-btn-cancel"
													title="Hủy đơn & hoàn kho"
												>
													<FaTimes />
												</button>
											)}
										</div>
									</td>
								</tr>
							))
						)}
					</tbody>
				</table>
			</div>

			<div className="ordermgmt-pagination">
				<button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}>
					Trước
				</button>
				<span>
					Trang {page} / {totalPages}
				</span>
				<button
					type="button"
					disabled={page >= totalPages}
					onClick={() => setPage(page + 1)}
				>
					Sau
				</button>
			</div>

			{showModal && selectedOrder && (
				<div className="ordermgmt-modal-overlay" onClick={() => setShowModal(false)}>
					<div
						className="ordermgmt-modal-content"
						onClick={(e) => e.stopPropagation()}
					>
						<div className="ordermgmt-modal-header">
							<h3>
								Chi tiết đơn:{' '}
								{selectedOrder.transactionCode || `#${selectedOrder.id}`}
							</h3>
							<button
								type="button"
								onClick={() => setShowModal(false)}
								className="ordermgmt-close-modal"
							>
								×
							</button>
						</div>
						<div className="ordermgmt-modal-body">
							<div className="ordermgmt-info-grid">
								<p>
									<strong>Mã giao dịch:</strong>{' '}
									{selectedOrder.transactionCode || 'Chưa có'}
								</p>
								<p>
									<strong>Người nhận:</strong> {selectedOrder.fullName}
								</p>
								<p>
									<strong>SĐT:</strong> {selectedOrder.phone}
								</p>
								<p>
									<strong>Địa chỉ:</strong> {selectedOrder.address || '—'}
								</p>
								<p>
									<strong>Email:</strong> {selectedOrder.email || '—'}
								</p>
								<p>
									<strong>Thanh toán:</strong> {selectedOrder.paymentMethod}
								</p>
								<p>
									<strong>Trạng thái:</strong> {getStatusBadge(selectedOrder.status)}
								</p>
								<p>
									<strong>Tồn kho:</strong> {getStockBadge(selectedOrder)}
								</p>
							</div>

							{selectedOrder.paymentFailureReason && (
								<div className="ordermgmt-failure-box">
									<strong>Lý do thất bại / hủy:</strong>{' '}
									{selectedOrder.paymentFailureReason}
								</div>
							)}

							<h4 className="ordermgmt-items-heading">Sản phẩm</h4>
							<ul className="ordermgmt-item-list">
								{orderItems.map((item, idx) => (
									<li key={idx} className="ordermgmt-item-row">
										<img
											src={item.coverImageUrl}
											alt={item.title}
											className="ordermgmt-item-thumb"
										/>
										<div className="ordermgmt-item-details">
											<span className="ordermgmt-item-title">
												{item.title}
											</span>
											<span className="ordermgmt-item-qty">
												SL: {item.quantity} · Giá bán:{' '}
												{Number(item.price).toLocaleString('vi-VN')} đ
												{typeof item.costPrice === 'number' &&
												item.costPrice > 0
													? ` · Giá nhập: ${Number(item.costPrice).toLocaleString('vi-VN')} đ`
													: ''}
											</span>
										</div>
									</li>
								))}
							</ul>
							<div className="ordermgmt-modal-total">
								Tổng cộng:{' '}
								<span>
									{Number(selectedOrder.totalAmount).toLocaleString('vi-VN')} đ
								</span>
							</div>
						</div>
						<div className="ordermgmt-modal-footer">
							<button
								type="button"
								onClick={() => setShowModal(false)}
								className="ordermgmt-btn-close"
							>
								Đóng
							</button>
						</div>
					</div>
				</div>
			)}

			<ConfirmModal
				isOpen={confirmModal.isOpen}
				title={confirmModal.title}
				message={confirmModal.message}
				confirmText="Xác nhận"
				cancelText="Quay lại"
				onConfirm={handleConfirmUpdate}
				onClose={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
				isDestructive={confirmModal.newStatus === 'CANCELLED'}
			/>
		</div>
	);
};

export default OrderManagement;
