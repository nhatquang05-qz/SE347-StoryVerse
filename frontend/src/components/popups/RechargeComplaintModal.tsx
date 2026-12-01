import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
	Check,
	CheckCircle2,
	Clock,
	Coins,
	Image as ImageIcon,
	MessageSquareWarning,
	ShieldCheck,
	X,
	XCircle,
	ZoomIn,
} from 'lucide-react';
import { useToast } from '../../contexts/ToastContext';
import { getApiBaseUrl } from '../../utils/apiConfig';
import type {
	ComplaintRecord,
	RechargeComplaintReason,
	RechargeComplaintResolution,
} from '../../types/complaintTypes';
import type { RechargePack } from '../../utils/coinRechargeUtils';
import { formatCoinNumber, formatVndPrice } from '../../utils/coinRechargeUtils';
import {
	RECHARGE_COMPLAINT_REASON_OPTIONS,
	RECHARGE_COMPLAINT_RESOLUTION_OPTIONS,
	getComplaintReasonLabel,
	getComplaintResolutionLabel,
	getComplaintStatusMeta,
	getComplaintStepIndex,
	parseComplaintImages,
} from '../../utils/complaintUtils';
import '../../assets/styles/ComplaintModal.css';

const API_URL = getApiBaseUrl();

export interface RechargeTransactionTarget {
	id: number;
	orderId: string;
	transactionCode?: string;
	amount: number;
	status: string;
	description: string;
	createdAt: string;
}

interface RechargeComplaintModalProps {
	isOpen: boolean;
	onClose: () => void;
	token: string;
	transaction?: RechargeTransactionTarget | null;
	packs: RechargePack[];
	existingData?: ComplaintRecord | null;
	onSuccess: () => void;
}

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

const RechargeComplaintModal: React.FC<RechargeComplaintModalProps> = ({
	isOpen,
	onClose,
	token,
	transaction,
	packs,
	existingData,
	onSuccess,
}) => {
	const { showToast } = useToast();
	const [transactionCode, setTransactionCode] = useState('');
	const [packId, setPackId] = useState<string>('');
	const [rechargeAmount, setRechargeAmount] = useState<string>('');
	const [reason, setReason] = useState<RechargeComplaintReason>('DEDUCTED_NO_COINS');
	const [requestedResolution, setRequestedResolution] =
		useState<RechargeComplaintResolution>('ADD_COINS');
	const [description, setDescription] = useState('');
	const [images, setImages] = useState<File[]>([]);
	const [previewImgs, setPreviewImgs] = useState<string[]>([]);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

	useEffect(() => {
		if (isOpen && !existingData) {
			setTransactionCode(transaction?.transactionCode || '');
			setPackId('');
			setRechargeAmount(transaction ? String(transaction.amount) : '');
			setReason('DEDUCTED_NO_COINS');
			setRequestedResolution('ADD_COINS');
			setDescription('');
			setImages([]);
			setPreviewImgs([]);
			setIsSubmitting(false);
		}
		if (!isOpen) {
			setLightboxUrl(null);
		}
	}, [isOpen, existingData, transaction]);

	const handlePackChange = (nextPackId: string) => {
		setPackId(nextPackId);
		const found = packs.find((p) => String(p.id) === nextPackId);
		if (found) {
			setRechargeAmount(String(found.price));
		}
	};

	const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files) {
			const files = Array.from(e.target.files);
			if (images.length + files.length > 5) {
				showToast('Tối đa 5 hình ảnh biên lai / minh chứng.', 'warning');
				return;
			}
			const oversized = files.find((file) => file.size > 10 * 1024 * 1024);
			if (oversized) {
				showToast('Mỗi hình ảnh phải nhỏ hơn 10MB.', 'warning');
				return;
			}
			setImages((prev) => [...prev, ...files]);
			setPreviewImgs((prev) => [...prev, ...files.map((file) => URL.createObjectURL(file))]);
		}
		e.target.value = '';
	};

	const removeImage = (index: number) => {
		const newImgs = [...images];
		newImgs.splice(index, 1);
		setImages(newImgs);
		const newPre = [...previewImgs];
		URL.revokeObjectURL(newPre[index]);
		newPre.splice(index, 1);
		setPreviewImgs(newPre);
	};

	const uploadImage = async (file: File): Promise<string> => {
		const formData = new FormData();
		formData.append('image', file);
		formData.append('uploadType', 'complaint_media');
		const res = await axios.post<{ imageUrl: string }>(`${API_URL}/upload`, formData, {
			headers: {
				'Content-Type': 'multipart/form-data',
				Authorization: `Bearer ${token}`,
			},
		});
		return res.data.imageUrl;
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (isSubmitting) return;

		if (!transaction && !transactionCode.trim() && !packId && !rechargeAmount.trim()) {
			showToast(
				'Vui lòng nhập mã giao dịch, chọn gói nạp hoặc nhập số tiền đã thanh toán.',
				'warning',
			);
			return;
		}

		if (description.trim().length < 10) {
			showToast('Vui lòng mô tả chi tiết sự cố (tối thiểu 10 ký tự).', 'warning');
			return;
		}

		setIsSubmitting(true);
		try {
			const imageUrls = await Promise.all(images.map((img) => uploadImage(img)));

			await axios.post(
				`${API_URL}/complaints/recharge/create`,
				{
					transactionId: transaction?.id ?? null,
					transactionCode: transaction
						? transaction.transactionCode || null
						: transactionCode.trim() || null,
					packId: transaction ? null : packId ? Number(packId) : null,
					rechargeAmount: transaction
						? transaction.amount
						: rechargeAmount.trim()
							? Number(rechargeAmount)
							: null,
					reason,
					requestedResolution,
					description: description.trim(),
					images: imageUrls,
				},
				{ headers: { Authorization: `Bearer ${token}` } },
			);

			showToast(
				'Đã gửi khiếu nại nạp xu thành công! StoryVerse sẽ đối soát và phản hồi sớm nhất.',
				'success',
			);
			onSuccess();
			onClose();
		} catch (error: unknown) {
			console.error('Recharge Complaint Error:', error);
			let errMsg = 'Lỗi gửi khiếu nại nạp xu. Vui lòng thử lại.';
			if (axios.isAxiosError<{ message?: string; error?: string }>(error)) {
				errMsg = error.response?.data?.message || error.response?.data?.error || errMsg;
			}
			showToast(errMsg, 'error');
		} finally {
			setIsSubmitting(false);
		}
	};

	if (!isOpen) return null;

	if (existingData) {
		const proofImages = parseComplaintImages(existingData.images);
		const statusMeta = getComplaintStatusMeta(existingData.status);
		const activeStep = getComplaintStepIndex(existingData.status);
		const isRejected = existingData.status === 'REJECTED';
		const isResolved = existingData.status === 'RESOLVED';
		const displayCode = existingData.transactionCode || `KN #${existingData.id}`;

		const steps = [
			{ label: 'Đã tiếp nhận', sub: formatDateTime(existingData.createdAt) },
			{ label: 'Đang đối soát', sub: 'Kiểm tra VNPay & biên lai' },
			{
				label: isRejected ? 'Đã từ chối' : 'Đã giải quyết',
				sub: existingData.resolvedAt ? formatDateTime(existingData.resolvedAt) : 'Chờ kết quả',
			},
		];

		return (
			<>
				<div className="cm-overlay" onClick={onClose}>
					<div className="cm-container" onClick={(e) => e.stopPropagation()}>
						<div className="cm-header">
							<div className="cm-header-title">
								<Coins size={20} />
								<div>
									<h3>Chi tiết khiếu nại nạp xu</h3>
									<span className="cm-header-sub">Giao dịch {displayCode}</span>
								</div>
							</div>
							<button
								type="button"
								className="cm-close-btn"
								onClick={onClose}
								aria-label="Đóng"
							>
								<X size={20} />
							</button>
						</div>

						<div className="cm-body">
							<div className={`cm-status-banner cm-status-banner--${statusMeta.badgeClass}`}>
								<div className="cm-status-banner-icon">
									{isResolved ? (
										<CheckCircle2 size={20} />
									) : isRejected ? (
										<XCircle size={20} />
									) : (
										<Clock size={20} />
									)}
								</div>
								<div>
									<strong>{statusMeta.label}</strong>
									<p>{statusMeta.description}</p>
								</div>
							</div>

							<div className="cm-stepper" aria-label="Tiến độ xử lý khiếu nại nạp xu">
								{steps.map((step, index) => {
									const isDone =
										index < activeStep ||
										(index === 2 && (isResolved || isRejected));
									const isCurrent = index === activeStep && !isDone;
									const isRejectedFinal = index === 2 && isRejected;
									return (
										<div
											key={step.label}
											className={`cm-step ${isDone ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''} ${isRejectedFinal ? 'is-rejected' : ''}`}
										>
											{index > 0 && (
												<span
													className={`cm-step-line ${index <= activeStep ? 'is-filled' : ''}`}
												/>
											)}
											<div className="cm-step-dot">
												{isRejectedFinal ? (
													<X size={13} />
												) : isDone ? (
													<Check size={13} />
												) : (
													<span>{index + 1}</span>
												)}
											</div>
											<span className="cm-step-label">{step.label}</span>
											<span className="cm-step-sub">{step.sub}</span>
										</div>
									);
								})}
							</div>

							<div className="cm-meta-grid">
								<div className="cm-meta-box">
									<span className="cm-meta-label">Mã giao dịch</span>
									<strong className="cm-meta-value">
										{existingData.transactionCode || 'Không có mã'}
									</strong>
								</div>
								<div className="cm-meta-box">
									<span className="cm-meta-label">Số tiền thanh toán</span>
									<strong className="cm-meta-value">
										{existingData.rechargeAmount
											? formatVndPrice(Number(existingData.rechargeAmount))
											: '—'}
									</strong>
								</div>
								<div className="cm-meta-box">
									<span className="cm-meta-label">Lý do khiếu nại</span>
									<strong className="cm-meta-value">
										{getComplaintReasonLabel(existingData.reason)}
									</strong>
								</div>
								<div className="cm-meta-box">
									<span className="cm-meta-label">Phương án đề xuất</span>
									<strong className="cm-meta-value">
										{getComplaintResolutionLabel(
											existingData.requestedResolution,
										)}
									</strong>
								</div>
							</div>

							<div className="cm-section">
								<label>Mô tả chi tiết của bạn</label>
								<div className="cm-text-content">{existingData.description}</div>
							</div>

							{proofImages.length > 0 && (
								<div className="cm-section">
									<label>Biên lai / Minh chứng đã gửi ({proofImages.length} ảnh)</label>
									<div className="cm-gallery">
										{proofImages.map((src, i) => (
											<button
												type="button"
												key={`${src}-${i}`}
												className="cm-preview-item cm-preview-item--clickable"
												onClick={() => setLightboxUrl(src)}
												title="Nhấn để phóng to ảnh"
											>
												<img src={src} alt={`Biên lai ${i + 1}`} />
												<span className="cm-zoom-hint">
													<ZoomIn size={14} />
												</span>
											</button>
										))}
									</div>
								</div>
							)}

							{(existingData.resolutionType ||
								existingData.adminReply ||
								existingData.compensatedCoins) && (
								<div
									className={`cm-admin-reply ${isRejected ? 'cm-admin-reply--rejected' : isResolved ? 'cm-admin-reply--resolved' : ''}`}
								>
									<div className="cm-admin-reply-head">
										<ShieldCheck size={17} />
										<strong>Phản hồi từ StoryVerse</strong>
									</div>
									{existingData.resolutionType && (
										<div className="cm-resolution-pill">
											Phương án giải quyết:{' '}
											<strong>
												{getComplaintResolutionLabel(
													existingData.resolutionType,
												)}
											</strong>
										</div>
									)}
									{existingData.compensatedCoins &&
										existingData.compensatedCoins > 0 && (
											<div className="cm-resolution-pill">
												Đã cộng bù vào ví:{' '}
												<strong>
													+{formatCoinNumber(existingData.compensatedCoins)}{' '}
													Xu
												</strong>
											</div>
										)}
									{existingData.adminReply && <p>{existingData.adminReply}</p>}
								</div>
							)}

							<div className="cm-footer">
								<button type="button" className="cm-btn cancel" onClick={onClose}>
									Đóng
								</button>
							</div>
						</div>
					</div>
				</div>

				{lightboxUrl && (
					<div className="cm-lightbox" onClick={() => setLightboxUrl(null)}>
						<button
							type="button"
							className="cm-lightbox-close"
							onClick={() => setLightboxUrl(null)}
							aria-label="Đóng ảnh phóng to"
						>
							<X size={24} />
						</button>
						<img
							src={lightboxUrl}
							alt="Ảnh biên lai phóng to"
							onClick={(e) => e.stopPropagation()}
						/>
					</div>
				)}
			</>
		);
	}

	return (
		<div className="cm-overlay" onClick={onClose}>
			<div className="cm-container" onClick={(e) => e.stopPropagation()}>
				<div className="cm-header">
					<div className="cm-header-title">
						<MessageSquareWarning size={20} />
						<div>
							<h3>Gửi khiếu nại nạp xu</h3>
							<span className="cm-header-sub">
								{transaction
									? `Giao dịch ${transaction.transactionCode || `#${transaction.orderId}`} · ${formatVndPrice(transaction.amount)}`
									: 'Báo lỗi giao dịch nạp xu / chưa nhận được Xu'}
							</span>
						</div>
					</div>
					<button
						type="button"
						className="cm-close-btn"
						onClick={onClose}
						aria-label="Đóng"
					>
						<X size={20} />
					</button>
				</div>

				<form onSubmit={handleSubmit} className="cm-body">
					<div className="cm-flow-guide">
						<div className="cm-flow-guide-title">Quy trình đối soát khiếu nại nạp xu</div>
						<ol className="cm-flow-guide-steps">
							<li>
								<strong>Bước 1:</strong> Cung cấp mã giao dịch (nếu có), chọn lý do
								và đính kèm ảnh chụp biên lai VNPay/ngân hàng.
							</li>
							<li>
								<strong>Bước 2:</strong> Đội ngũ StoryVerse kiểm tra &amp; đối soát
								sao kê cổng thanh toán trong vòng 24 giờ.
							</li>
							<li>
								<strong>Bước 3:</strong> Hệ thống tự động cộng bù Xu vào ví hoặc hỗ
								trợ hoàn tiền và gửi thông báo cho bạn.
							</li>
						</ol>
					</div>

					{!transaction && (
						<>
							<div className="cm-section">
								<label htmlFor="rcm-tx-code">
									Mã giao dịch VNPay / StoryVerse (nếu có)
								</label>
								<input
									id="rcm-tx-code"
									type="text"
									className="cm-select"
									value={transactionCode}
									onChange={(e) => setTransactionCode(e.target.value)}
									placeholder="Ví dụ: RC123456 hoặc mã giao dịch ngân hàng..."
									maxLength={100}
								/>
							</div>

							<div className="cm-meta-grid">
								<div className="cm-section">
									<label htmlFor="rcm-pack">Gói nạp đã chọn</label>
									<select
										id="rcm-pack"
										className="cm-select"
										value={packId}
										onChange={(e) => handlePackChange(e.target.value)}
									>
										<option value="">-- Chọn gói nạp (nếu nhớ) --</option>
										{packs.map((pack) => (
											<option key={pack.id} value={pack.id}>
												{formatCoinNumber(pack.coins + pack.bonus)} Xu (
												{formatVndPrice(pack.price)})
											</option>
										))}
									</select>
								</div>

								<div className="cm-section">
									<label htmlFor="rcm-amount">Số tiền đã thanh toán (VNĐ)</label>
									<input
										id="rcm-amount"
										type="number"
										min="1000"
										step="1000"
										className="cm-select"
										value={rechargeAmount}
										onChange={(e) => setRechargeAmount(e.target.value)}
										placeholder="Ví dụ: 50000"
									/>
								</div>
							</div>
						</>
					)}

					<div className="cm-section">
						<label htmlFor="rcm-reason">
							Lý do khiếu nại <span className="required">*</span>
						</label>
						<select
							id="rcm-reason"
							className="cm-select"
							value={reason}
							onChange={(e) => setReason(e.target.value as RechargeComplaintReason)}
						>
							{RECHARGE_COMPLAINT_REASON_OPTIONS.map((opt) => (
								<option key={opt.value} value={opt.value}>
									{opt.label}
								</option>
							))}
						</select>
					</div>

					<div className="cm-section">
						<label htmlFor="rcm-resolution">
							Phương án hỗ trợ mong muốn <span className="required">*</span>
						</label>
						<select
							id="rcm-resolution"
							className="cm-select"
							value={requestedResolution}
							onChange={(e) =>
								setRequestedResolution(
									e.target.value as RechargeComplaintResolution,
								)
							}
						>
							{RECHARGE_COMPLAINT_RESOLUTION_OPTIONS.map((opt) => (
								<option key={opt.value} value={opt.value}>
									{opt.label}
								</option>
							))}
						</select>
					</div>

					<div className="cm-section">
						<label htmlFor="rcm-description">
							Mô tả chi tiết sự cố <span className="required">*</span>
						</label>
						<textarea
							id="rcm-description"
							className="cm-textarea"
							value={description}
							onChange={(e) => setDescription(e.target.value)}
							placeholder="Ví dụ: Đã thanh toán gói 50.000đ qua VNPay lúc 14:20, ngân hàng đã trừ tiền nhưng tài khoản chưa được cộng Xu..."
						/>
						<span className="cm-field-hint">
							Tối thiểu 10 ký tự ({description.trim().length} ký tự)
						</span>
					</div>

					<div className="cm-section">
						<label>Ảnh chụp biên lai / giao dịch (tối đa 5 ảnh)</label>
						<div className="cm-upload-group">
							<label
								className={`cm-upload-btn ${images.length >= 5 ? 'disabled' : ''}`}
							>
								<ImageIcon size={16} /> Thêm ảnh biên lai ({images.length}/5)
								<input
									type="file"
									accept="image/jpeg,image/png,image/gif,image/webp"
									multiple
									onChange={handleImageChange}
									hidden
									disabled={images.length >= 5}
								/>
							</label>
						</div>

						{previewImgs.length > 0 && (
							<div className="cm-gallery">
								{previewImgs.map((src, i) => (
									<div key={src} className="cm-preview-item">
										<img src={src} alt={`Ảnh biên lai ${i + 1}`} />
										<button
											type="button"
											className="cm-remove-btn"
											onClick={() => removeImage(i)}
											aria-label="Xóa ảnh"
										>
											<X size={12} />
										</button>
									</div>
								))}
							</div>
						)}
					</div>

					<div className="cm-footer">
						<button type="button" className="cm-btn cancel" onClick={onClose}>
							Hủy bỏ
						</button>
						<button type="submit" className="cm-btn submit" disabled={isSubmitting}>
							{isSubmitting ? 'Đang gửi khiếu nại...' : 'Gửi khiếu nại nạp xu'}
						</button>
					</div>
				</form>
			</div>
		</div>
	);
};

export default RechargeComplaintModal;
