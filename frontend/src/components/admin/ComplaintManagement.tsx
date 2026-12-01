import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
	CheckCircle2,
	Clock,
	Coins,
	ExternalLink,
	Eye,
	Image as ImageIcon,
	Package,
	RefreshCw,
	Search,
	ShieldCheck,
	Video,
	X,
	XCircle,
	ZoomIn,
} from 'lucide-react';
import { useToast } from '../../contexts/ToastContext';
import { useAuth } from '../../contexts/AuthContext';
import { getApiBaseUrl, getApiOrigin } from '../../utils/apiConfig';
import { formatVndPrice, normalizeOrderImageUrl } from '../../utils/shoppingUtils';
import type {
	AdminComplaintRecord,
	AnyComplaintResolution,
	ComplaintStatus,
	ComplaintType,
} from '../../types/complaintTypes';
import {
	ADMIN_RECHARGE_REPLY_TEMPLATES,
	ADMIN_REPLY_TEMPLATES,
	COMPLAINT_RESOLUTION_OPTIONS,
	RECHARGE_COMPLAINT_RESOLUTION_OPTIONS,
	type AdminReplyTemplate,
	getComplaintReasonLabel,
	getComplaintResolutionLabel,
	getComplaintStatusMeta,
	parseComplaintImages,
} from '../../utils/complaintUtils';
import '../../assets/styles/ComplaintManagement.css';

const API_URL = getApiBaseUrl();
const SERVER_URL = getApiOrigin(API_URL);

type StatusFilter = 'ALL' | ComplaintStatus;
type TypeFilter = 'ALL' | ComplaintType;

const STATUS_FILTER_TABS: Array<{ key: StatusFilter; label: string }> = [
	{ key: 'ALL', label: 'Tất cả' },
	{ key: 'PENDING', label: 'Chờ tiếp nhận' },
	{ key: 'PROCESSING', label: 'Đang xử lý' },
	{ key: 'RESOLVED', label: 'Đã giải quyết' },
	{ key: 'REJECTED', label: 'Đã từ chối' },
];

const formatDateTime = (dateString?: string | null): string => {
	if (!dateString) return '—';
	const parsed = new Date(dateString);
	if (Number.isNaN(parsed.getTime())) return '—';
	return parsed.toLocaleDateString('vi-VN', {
		hour: '2-digit',
		minute: '2-digit',
		day: '2-digit',
		month: '2-digit',
		year: 'numeric',
	});
};

const formatTransactionStatus = (status?: string | null): string => {
	if (!status) return 'Chưa ghi nhận trên hệ thống';
	const upper = status.toUpperCase();
	if (upper === 'SUCCESS') return 'Thành công';
	if (upper === 'FAILED') return 'Thất bại';
	if (upper === 'PENDING') return 'Đang xử lý';
	return status;
};

const ComplaintManagement: React.FC = () => {
	const [complaints, setComplaints] = useState<AdminComplaintRecord[]>([]);
	const [loading, setLoading] = useState(true);
	const [typeFilter, setTypeFilter] = useState<TypeFilter>('ALL');
	const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
	const [searchQuery, setSearchQuery] = useState('');

	const [selectedComplaint, setSelectedComplaint] = useState<AdminComplaintRecord | null>(null);
	const [replyText, setReplyText] = useState('');
	const [processingStatus, setProcessingStatus] = useState<ComplaintStatus>('PROCESSING');
	const [resolutionType, setResolutionType] = useState<AnyComplaintResolution>('REPLACE');
	const [compensateCoins, setCompensateCoins] = useState<string>('');
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

	const { token } = useAuth();
	const { showToast } = useToast();

	const fetchComplaints = useCallback(async () => {
		if (!token) return;
		setLoading(true);
		try {
			const res = await fetch(`${API_URL}/complaints/all`, {
				headers: { Authorization: `Bearer ${token}` },
			});
			if (res.ok) {
				const data: unknown = await res.json();
				setComplaints(Array.isArray(data) ? (data as AdminComplaintRecord[]) : []);
			} else {
				showToast('Không thể tải danh sách khiếu nại.', 'error');
			}
		} catch (error) {
			console.error(error);
			showToast('Lỗi tải dữ liệu khiếu nại.', 'error');
		} finally {
			setLoading(false);
		}
	}, [token, showToast]);

	useEffect(() => {
		void fetchComplaints();
	}, [fetchComplaints]);

	const typeCounts = useMemo(() => {
		let order = 0;
		let recharge = 0;
		for (const item of complaints) {
			if (item.complaintType === 'RECHARGE') recharge += 1;
			else order += 1;
		}
		return { ALL: complaints.length, ORDER: order, RECHARGE: recharge };
	}, [complaints]);

	const complaintsByType = useMemo(() => {
		if (typeFilter === 'ALL') return complaints;
		return complaints.filter((item) => (item.complaintType || 'ORDER') === typeFilter);
	}, [complaints, typeFilter]);

	const counts = useMemo(() => {
		const summary: Record<StatusFilter, number> = {
			ALL: complaintsByType.length,
			PENDING: 0,
			PROCESSING: 0,
			RESOLVED: 0,
			REJECTED: 0,
		};
		for (const item of complaintsByType) {
			if (item.status in summary) {
				summary[item.status] += 1;
			}
		}
		return summary;
	}, [complaintsByType]);

	const filteredComplaints = useMemo(() => {
		const q = searchQuery.trim().toLowerCase();
		return complaintsByType.filter((item) => {
			if (statusFilter !== 'ALL' && item.status !== statusFilter) {
				return false;
			}
			if (!q) return true;
			const refCode = (
				item.transactionCode ||
				(item.orderDisplayId ? `#${item.orderDisplayId}` : `#${item.id}`)
			).toLowerCase();
			return (
				refCode.includes(q) ||
				item.fullName.toLowerCase().includes(q) ||
				item.email.toLowerCase().includes(q) ||
				item.description.toLowerCase().includes(q) ||
				getComplaintReasonLabel(item.reason).toLowerCase().includes(q)
			);
		});
	}, [complaintsByType, statusFilter, searchQuery]);

	const handleOpenDetail = (item: AdminComplaintRecord) => {
		const isRecharge = item.complaintType === 'RECHARGE';
		setSelectedComplaint(item);
		setReplyText(item.adminReply || '');
		setProcessingStatus(item.status === 'PENDING' ? 'PROCESSING' : item.status);

		const options = isRecharge
			? RECHARGE_COMPLAINT_RESOLUTION_OPTIONS
			: COMPLAINT_RESOLUTION_OPTIONS;
		const fallbackRes: AnyComplaintResolution = isRecharge ? 'ADD_COINS' : 'REPLACE';
		const initialRes = (item.resolutionType ||
			item.requestedResolution ||
			fallbackRes) as AnyComplaintResolution;
		const isValidRes = options.some((opt) => opt.value === initialRes);
		setResolutionType(isValidRes ? initialRes : fallbackRes);

		if (isRecharge) {
			const suggestedCoins =
				item.compensatedCoins ||
				(item.packCoins ? Number(item.packCoins) + Number(item.packBonus || 0) : 0);
			setCompensateCoins(suggestedCoins > 0 ? String(suggestedCoins) : '');
		} else {
			setCompensateCoins('');
		}
	};

	const handleCloseModal = () => {
		setSelectedComplaint(null);
		setLightboxUrl(null);
	};

	const handleApplyTemplate = (template: AdminReplyTemplate) => {
		setProcessingStatus(template.status);
		if (template.resolutionType) {
			setResolutionType(template.resolutionType);
		}
		setReplyText(template.text);
	};

	const handleSubmitReply = async () => {
		if (!selectedComplaint || !token) return;

		const isRecharge = selectedComplaint.complaintType === 'RECHARGE';
		const needsCoinCredit =
			isRecharge &&
			processingStatus === 'RESOLVED' &&
			resolutionType === 'ADD_COINS' &&
			!selectedComplaint.compensatedAt;

		if (
			(processingStatus === 'RESOLVED' || processingStatus === 'REJECTED') &&
			replyText.trim().length < 5
		) {
			showToast(
				'Vui lòng nhập nội dung phản hồi rõ ràng cho khách hàng trước khi chốt kết quả.',
				'warning',
			);
			return;
		}

		let parsedCoins: number | undefined;
		if (needsCoinCredit) {
			const numericCoins = Number(compensateCoins);
			if (!Number.isInteger(numericCoins) || numericCoins < 1 || numericCoins > 10000000) {
				showToast(
					'Vui lòng nhập số Xu cộng bù hợp lệ (số nguyên từ 1 đến 10.000.000).',
					'warning',
				);
				return;
			}
			parsedCoins = numericCoins;
		}

		setIsSubmitting(true);
		try {
			const res = await fetch(`${API_URL}/complaints/reply/${selectedComplaint.id}`, {
				method: 'PUT',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify({
					adminReply: replyText.trim(),
					status: processingStatus,
					resolutionType: processingStatus === 'RESOLVED' ? resolutionType : null,
					compensateCoins: parsedCoins,
				}),
			});

			const data = (await res.json().catch(() => ({}))) as {
				message?: string;
				complaint?: Partial<AdminComplaintRecord>;
			};

			if (res.ok) {
				showToast(data.message || 'Đã cập nhật xử lý khiếu nại thành công!', 'success');
				setComplaints((prev) =>
					prev.map((c) =>
						c.id === selectedComplaint.id
							? {
									...c,
									adminReply: replyText.trim() || null,
									status: processingStatus,
									resolutionType:
										processingStatus === 'RESOLVED' ? resolutionType : null,
									compensatedCoins:
										data.complaint?.compensatedCoins ?? c.compensatedCoins,
									compensatedAt:
										data.complaint?.compensatedAt ?? c.compensatedAt,
									resolvedAt:
										data.complaint?.resolvedAt ??
										(processingStatus === 'RESOLVED' ||
										processingStatus === 'REJECTED'
											? new Date().toISOString()
											: null),
								}
							: c,
					),
				);
				handleCloseModal();
			} else {
				showToast(data.message || 'Có lỗi xảy ra khi cập nhật khiếu nại.', 'error');
			}
		} catch (error) {
			console.error(error);
			showToast('Lỗi kết nối tới máy chủ.', 'error');
		} finally {
			setIsSubmitting(false);
		}
	};

	const selectedImages = selectedComplaint ? parseComplaintImages(selectedComplaint.images) : [];
	const selectedIsRecharge = selectedComplaint?.complaintType === 'RECHARGE';
	const activeTemplates = selectedIsRecharge
		? ADMIN_RECHARGE_REPLY_TEMPLATES
		: ADMIN_REPLY_TEMPLATES;
	const activeResolutionOptions = selectedIsRecharge
		? RECHARGE_COMPLAINT_RESOLUTION_OPTIONS
		: COMPLAINT_RESOLUTION_OPTIONS;

	return (
		<div className="cmp-admin-view">
			<div className="cmp-admin-header">
				<div>
					<h2 className="cmp-admin-title">Giải Quyết Khiếu Nại (Đơn Hàng &amp; Nạp Xu)</h2>
					<p className="cmp-admin-subtitle">
						Tiếp nhận → Đối soát đơn hàng / giao dịch VNPay &amp; minh chứng → Chốt
						phương án xử lý (cộng bù Xu tự động / hoàn tiền / đổi trả) &amp; thông báo
						cho khách hàng.
					</p>
				</div>
				<button
					type="button"
					className="cmp-refresh-btn"
					onClick={() => void fetchComplaints()}
					disabled={loading}
				>
					<RefreshCw size={15} />
					Làm mới
				</button>
			</div>

			<div className="cmp-type-filter-bar" role="group" aria-label="Phân loại khiếu nại">
				<button
					type="button"
					className={`cmp-type-pill ${typeFilter === 'ALL' ? 'is-active' : ''}`}
					onClick={() => setTypeFilter('ALL')}
				>
					Tất cả ({typeCounts.ALL})
				</button>
				<button
					type="button"
					className={`cmp-type-pill ${typeFilter === 'ORDER' ? 'is-active' : ''}`}
					onClick={() => setTypeFilter('ORDER')}
				>
					<Package size={14} />
					Khiếu nại đơn hàng ({typeCounts.ORDER})
				</button>
				<button
					type="button"
					className={`cmp-type-pill ${typeFilter === 'RECHARGE' ? 'is-active' : ''}`}
					onClick={() => setTypeFilter('RECHARGE')}
				>
					<Coins size={14} />
					Khiếu nại nạp xu ({typeCounts.RECHARGE})
				</button>
			</div>

			<div className="cmp-stats-grid">
				<div className="cmp-stat-card cmp-stat-card--pending">
					<Clock size={18} />
					<div>
						<span>Chờ tiếp nhận</span>
						<strong>{counts.PENDING}</strong>
					</div>
				</div>
				<div className="cmp-stat-card cmp-stat-card--processing">
					<ShieldCheck size={18} />
					<div>
						<span>Đang xác minh</span>
						<strong>{counts.PROCESSING}</strong>
					</div>
				</div>
				<div className="cmp-stat-card cmp-stat-card--resolved">
					<CheckCircle2 size={18} />
					<div>
						<span>Đã giải quyết</span>
						<strong>{counts.RESOLVED}</strong>
					</div>
				</div>
				<div className="cmp-stat-card cmp-stat-card--rejected">
					<XCircle size={18} />
					<div>
						<span>Đã từ chối</span>
						<strong>{counts.REJECTED}</strong>
					</div>
				</div>
			</div>

			<div className="cmp-toolbar">
				<div className="cmp-filter-tabs" role="tablist">
					{STATUS_FILTER_TABS.map((tab) => (
						<button
							key={tab.key}
							type="button"
							role="tab"
							aria-selected={statusFilter === tab.key}
							className={`cmp-filter-tab ${statusFilter === tab.key ? 'is-active' : ''}`}
							onClick={() => setStatusFilter(tab.key)}
						>
							{tab.label}
							<span className="cmp-tab-count">{counts[tab.key]}</span>
						</button>
					))}
				</div>

				<div className="cmp-search-box">
					<Search size={16} />
					<input
						type="text"
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						placeholder="Tìm mã đơn, mã GD nạp xu, khách hàng, lý do..."
					/>
					{searchQuery && (
						<button
							type="button"
							className="cmp-search-clear"
							onClick={() => setSearchQuery('')}
							aria-label="Xóa tìm kiếm"
						>
							<X size={14} />
						</button>
					)}
				</div>
			</div>

			<div className="cmp-table-container">
				{loading ? (
					<div className="cmp-empty-state">Đang tải danh sách khiếu nại...</div>
				) : filteredComplaints.length === 0 ? (
					<div className="cmp-empty-state">
						Không có khiếu nại nào phù hợp với bộ lọc hiện tại.
					</div>
				) : (
					<table className="cmp-table">
						<thead>
							<tr>
								<th>Mã KN</th>
								<th>Khách hàng</th>
								<th>Loại &amp; Giao dịch</th>
								<th>Lý do &amp; Đề xuất</th>
								<th>Minh chứng</th>
								<th>Ngày gửi</th>
								<th>Trạng thái</th>
								<th>Hành động</th>
							</tr>
						</thead>
						<tbody>
							{filteredComplaints.map((item) => {
								const imgs = parseComplaintImages(item.images);
								const meta = getComplaintStatusMeta(item.status);
								const isRecharge = item.complaintType === 'RECHARGE';
								const displayAmount = isRecharge
									? item.rechargeAmount
									: item.orderTotalAmount;
								return (
									<tr key={item.id}>
										<td>#{item.id}</td>
										<td>
											<div className="cmp-user-cell">
												<span className="cmp-user-name">
													{item.fullName}
												</span>
												<span className="cmp-user-email">{item.email}</span>
											</div>
										</td>
										<td>
											<div className="cmp-order-cell">
												<span
													className={`cmp-type-badge ${isRecharge ? 'cmp-type-badge--recharge' : 'cmp-type-badge--order'}`}
												>
													{isRecharge ? (
														<>
															<Coins size={11} /> Nạp xu
														</>
													) : (
														<>
															<Package size={11} /> Đơn hàng
														</>
													)}
												</span>
												<strong className="cmp-order-code">
													{item.transactionCode ||
														(item.orderDisplayId
															? `#${item.orderDisplayId}`
															: `GD #${item.id}`)}
												</strong>
												{displayAmount !== undefined &&
													displayAmount !== null && (
														<span className="cmp-order-amount">
															{formatVndPrice(Number(displayAmount))}
														</span>
													)}
											</div>
										</td>
										<td>
											<div className="cmp-reason-cell">
												<span className="cmp-reason-main">
													{getComplaintReasonLabel(item.reason)}
												</span>
												<span className="cmp-reason-sub">
													Đề xuất:{' '}
													{getComplaintResolutionLabel(
														item.requestedResolution,
													)}
												</span>
												{item.compensatedCoins &&
													item.compensatedCoins > 0 && (
														<span className="cmp-compensated-chip">
															+
															{Number(
																item.compensatedCoins,
															).toLocaleString('vi-VN')}{' '}
															Xu đã bù
														</span>
													)}
											</div>
										</td>
										<td>
											<div className="cmp-media-cell">
												{imgs.length > 0 && (
													<span className="cmp-media-chip">
														<ImageIcon size={13} />
														{imgs.length} ảnh
													</span>
												)}
												{item.video && (
													<span className="cmp-media-chip">
														<Video size={13} />1 video
													</span>
												)}
												{imgs.length === 0 && !item.video && (
													<span className="cmp-media-empty">
														Không có
													</span>
												)}
											</div>
										</td>
										<td>{formatDateTime(item.createdAt)}</td>
										<td>
											<span
												className={`cmp-status-badge cmp-status-badge--${meta.badgeClass}`}
											>
												{meta.shortLabel}
											</span>
										</td>
										<td>
											<button
												type="button"
												className="cmp-action-btn"
												onClick={() => handleOpenDetail(item)}
											>
												<Eye size={14} />
												Xem &amp; Xử lý
											</button>
										</td>
									</tr>
								);
							})}
						</tbody>
					</table>
				)}
			</div>

			{selectedComplaint && (
				<div className="cmp-modal-overlay" onClick={handleCloseModal}>
					<div className="cmp-modal-box" onClick={(e) => e.stopPropagation()}>
						<div className="cmp-modal-header">
							<div>
								<h3>
									Xử lý khiếu nại{' '}
									{selectedIsRecharge ? 'nạp xu' : 'đơn hàng'} #
									{selectedComplaint.id}
								</h3>
								<span className="cmp-modal-sub">
									Gửi lúc {formatDateTime(selectedComplaint.createdAt)} · Khách
									hàng: {selectedComplaint.fullName} ({selectedComplaint.email})
								</span>
							</div>
							<button
								type="button"
								className="cmp-close-btn"
								onClick={handleCloseModal}
								aria-label="Đóng"
							>
								<X size={20} />
							</button>
						</div>

						<div className="cmp-modal-body">
							{/* Block 1: Context (Order or Recharge) */}
							{selectedIsRecharge ? (
								<section className="cmp-section-card">
									<div className="cmp-section-title">
										<Coins size={16} />
										Thông tin giao dịch nạp xu liên quan
									</div>
									<div className="cmp-order-meta-grid">
										<div>
											<span className="cmp-meta-label">Mã giao dịch</span>
											<strong className="cmp-order-code">
												{selectedComplaint.transactionCode ||
													'Khách không cung cấp'}
											</strong>
										</div>
										<div>
											<span className="cmp-meta-label">
												Số tiền thanh toán
											</span>
											<strong>
												{selectedComplaint.rechargeAmount
													? formatVndPrice(
															Number(
																selectedComplaint.rechargeAmount,
															),
														)
													: '—'}
											</strong>
										</div>
										<div>
											<span className="cmp-meta-label">Gói nạp xu</span>
											<strong>
												{selectedComplaint.packCoins
													? `${Number(selectedComplaint.packCoins).toLocaleString('vi-VN')} Xu${selectedComplaint.packBonus ? ` (+${Number(selectedComplaint.packBonus).toLocaleString('vi-VN')} thưởng)` : ''}`
													: 'Không xác định'}
											</strong>
										</div>
										<div>
											<span className="cmp-meta-label">
												Trạng thái GD trên hệ thống
											</span>
											<strong>
												{formatTransactionStatus(
													selectedComplaint.transactionStatus,
												)}
											</strong>
										</div>
									</div>
									{selectedComplaint.transactionDescription && (
										<div className="cmp-description-box">
											Ghi chú hệ thống:{' '}
											{selectedComplaint.transactionDescription}
										</div>
									)}
								</section>
							) : (
								<section className="cmp-section-card">
									<div className="cmp-section-title">
										<Package size={16} />
										Thông tin đơn hàng liên quan
									</div>
									<div className="cmp-order-meta-grid">
										<div>
											<span className="cmp-meta-label">Mã đơn hàng</span>
											<strong className="cmp-order-code">
												{selectedComplaint.transactionCode ||
													`#${selectedComplaint.orderDisplayId}`}
											</strong>
										</div>
										<div>
											<span className="cmp-meta-label">Tổng thanh toán</span>
											<strong>
												{selectedComplaint.orderTotalAmount !== undefined
													? formatVndPrice(
															Number(
																selectedComplaint.orderTotalAmount,
															),
														)
													: '—'}
											</strong>
										</div>
										<div>
											<span className="cmp-meta-label">Phương thức TT</span>
											<strong>
												{selectedComplaint.orderPaymentMethod || '—'}
											</strong>
										</div>
										<div>
											<span className="cmp-meta-label">
												Người nhận / SĐT
											</span>
											<strong>
												{selectedComplaint.receiverName ||
													selectedComplaint.fullName}{' '}
												{selectedComplaint.receiverPhone
													? `· ${selectedComplaint.receiverPhone}`
													: ''}
											</strong>
										</div>
									</div>

									{selectedComplaint.orderItems &&
										selectedComplaint.orderItems.length > 0 && (
											<div className="cmp-order-items">
												{selectedComplaint.orderItems.map((oi) => (
													<div key={oi.id} className="cmp-order-item-row">
														<img
															src={normalizeOrderImageUrl(
																oi.coverImageUrl,
																SERVER_URL,
															)}
															alt={oi.title}
															className="cmp-order-item-thumb"
														/>
														<div className="cmp-order-item-info">
															<span className="cmp-order-item-title">
																{oi.title}
															</span>
															<span className="cmp-order-item-meta">
																SL: ×{oi.quantity} · Đơn giá:{' '}
																{formatVndPrice(Number(oi.price))}
															</span>
														</div>
													</div>
												))}
											</div>
										)}
								</section>
							)}

							{/* Block 2: Complaint Details & Proof Media */}
							<section className="cmp-section-card">
								<div className="cmp-section-title">
									<ImageIcon size={16} />
									Nội dung khiếu nại &amp; Minh chứng
								</div>

								<div className="cmp-detail-grid">
									<div className="cmp-detail-pill">
										<span className="cmp-meta-label">Lý do khiếu nại</span>
										<strong>
											{getComplaintReasonLabel(selectedComplaint.reason)}
										</strong>
									</div>
									<div className="cmp-detail-pill">
										<span className="cmp-meta-label">
											Phương án khách đề xuất
										</span>
										<strong>
											{getComplaintResolutionLabel(
												selectedComplaint.requestedResolution,
											)}
										</strong>
									</div>
								</div>

								<div className="cmp-description-box">
									{selectedComplaint.description}
								</div>

								<div className="cmp-proof-block">
									<span className="cmp-meta-label">
										Minh chứng ({selectedImages.length} ảnh
										{selectedComplaint.video ? ', 1 video' : ''}):
									</span>
									{selectedImages.length > 0 || selectedComplaint.video ? (
										<div className="cmp-proof-gallery">
											{selectedImages.map((imgUrl, idx) => (
												<button
													type="button"
													key={`${imgUrl}-${idx}`}
													className="cmp-proof-thumb"
													onClick={() => setLightboxUrl(imgUrl)}
													title="Nhấn để phóng to ảnh"
												>
													<img
														src={imgUrl}
														alt={`Minh chứng khiếu nại ${idx + 1}`}
													/>
													<span className="cmp-proof-zoom">
														<ZoomIn size={14} />
													</span>
												</button>
											))}
											{selectedComplaint.video && (
												<div className="cmp-proof-video-wrap">
													<video
														src={selectedComplaint.video}
														controls
														className="cmp-proof-video"
													/>
												</div>
											)}
										</div>
									) : (
										<p className="cmp-media-empty">
											Khách hàng không đính kèm ảnh hoặc video minh chứng.
										</p>
									)}
								</div>
							</section>

							{/* Block 3: Admin Resolution Form */}
							<section className="cmp-section-card cmp-resolution-section">
								<div className="cmp-section-title">
									<ShieldCheck size={16} />
									Cập nhật xử lý &amp; Phản hồi khách hàng
								</div>

								<div className="cmp-quick-templates">
									<span className="cmp-meta-label">Mẫu phản hồi nhanh:</span>
									<div className="cmp-template-chips">
										{activeTemplates.map((tpl) => (
											<button
												type="button"
												key={tpl.label}
												className="cmp-template-chip"
												onClick={() => handleApplyTemplate(tpl)}
											>
												{tpl.label}
											</button>
										))}
									</div>
								</div>

								<div className="cmp-form-row">
									<div className="cmp-form-group">
										<label className="cmp-form-label" htmlFor="cmp-status">
											Trạng thái xử lý
										</label>
										<select
											id="cmp-status"
											className="cmp-form-select"
											value={processingStatus}
											onChange={(e) =>
												setProcessingStatus(
													e.target.value as ComplaintStatus,
												)
											}
										>
											<option value="PENDING">Chờ tiếp nhận</option>
											<option value="PROCESSING">
												Đang xác minh &amp; xử lý
											</option>
											<option value="RESOLVED">
												Chấp nhận (Đã giải quyết)
											</option>
											<option value="REJECTED">Từ chối khiếu nại</option>
										</select>
									</div>

									{processingStatus === 'RESOLVED' && (
										<div className="cmp-form-group">
											<label
												className="cmp-form-label"
												htmlFor="cmp-res-type"
											>
												Phương án giải quyết áp dụng *
											</label>
											<select
												id="cmp-res-type"
												className="cmp-form-select"
												value={resolutionType}
												onChange={(e) =>
													setResolutionType(
														e.target.value as AnyComplaintResolution,
													)
												}
											>
												{activeResolutionOptions.map((opt) => (
													<option key={opt.value} value={opt.value}>
														{opt.label}
													</option>
												))}
											</select>
										</div>
									)}
								</div>

								{selectedIsRecharge &&
									processingStatus === 'RESOLVED' &&
									resolutionType === 'ADD_COINS' && (
										<div className="cmp-compensate-box">
											{selectedComplaint.compensatedAt ? (
												<div className="cmp-compensated-done">
													<CheckCircle2 size={17} />
													<span>
														Đã cộng bù +
														{Number(
															selectedComplaint.compensatedCoins || 0,
														).toLocaleString('vi-VN')}{' '}
														Xu vào ví khách hàng lúc{' '}
														{formatDateTime(
															selectedComplaint.compensatedAt,
														)}{' '}
														(hệ thống tự động chống cộng trùng).
													</span>
												</div>
											) : (
												<>
													<label
														className="cmp-form-label"
														htmlFor="cmp-compensate-coins"
													>
														Số Xu cộng bù vào ví khách hàng{' '}
														<span className="cmp-required">*</span>
													</label>
													<input
														id="cmp-compensate-coins"
														type="number"
														min={1}
														max={10000000}
														step={1}
														className="cmp-form-input"
														value={compensateCoins}
														onChange={(e) =>
															setCompensateCoins(e.target.value)
														}
														placeholder="Nhập số Xu cần cộng bù (ví dụ: 550)"
													/>
													<p className="cmp-compensate-hint">
														Khi bấm lưu, hệ thống sẽ tự động cộng trực
														tiếp số Xu này (kèm EXP tương ứng) vào tài
														khoản của {selectedComplaint.fullName} và
														gửi thông báo nạp xu.
													</p>
												</>
											)}
										</div>
									)}

								<div className="cmp-form-group">
									<label className="cmp-form-label" htmlFor="cmp-reply-text">
										Nội dung phản hồi gửi khách hàng{' '}
										{(processingStatus === 'RESOLVED' ||
											processingStatus === 'REJECTED') && (
											<span className="cmp-required">*</span>
										)}
									</label>
									<textarea
										id="cmp-reply-text"
										className="cmp-form-textarea"
										rows={4}
										value={replyText}
										onChange={(e) => setReplyText(e.target.value)}
										placeholder={
											selectedIsRecharge
												? 'Nhập rõ kết quả đối soát VNPay, số Xu đã cộng bù hoặc lý do từ chối...'
												: 'Nhập rõ kết quả xác minh, phương án hoàn tiền/đổi trả hoặc lý do từ chối...'
										}
									/>
								</div>
							</section>
						</div>

						<div className="cmp-modal-footer">
							<button
								type="button"
								className="cmp-btn-cancel"
								onClick={handleCloseModal}
							>
								Đóng
							</button>
							<button
								type="button"
								className="cmp-btn-submit"
								onClick={() => void handleSubmitReply()}
								disabled={isSubmitting}
							>
								{isSubmitting ? 'Đang lưu...' : 'Lưu xử lý & Gửi thông báo'}
							</button>
						</div>
					</div>
				</div>
			)}

			{lightboxUrl && (
				<div className="cmp-lightbox" onClick={() => setLightboxUrl(null)}>
					<div className="cmp-lightbox-toolbar" onClick={(e) => e.stopPropagation()}>
						<a
							href={lightboxUrl}
							target="_blank"
							rel="noreferrer"
							className="cmp-lightbox-link"
						>
							<ExternalLink size={15} />
							Mở ảnh gốc
						</a>
						<button
							type="button"
							className="cmp-lightbox-close"
							onClick={() => setLightboxUrl(null)}
							aria-label="Đóng ảnh phóng to"
						>
							<X size={20} />
						</button>
					</div>
					<img
						src={lightboxUrl}
						alt="Ảnh minh chứng phóng to"
						onClick={(e) => e.stopPropagation()}
					/>
				</div>
			)}
		</div>
	);
};

export default ComplaintManagement;
