import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
	Check,
	CheckCircle2,
	Clock,
	Image as ImageIcon,
	MessageSquareWarning,
	ShieldCheck,
	Video,
	X,
	XCircle,
	ZoomIn,
} from 'lucide-react';
import { useToast } from '../../contexts/ToastContext';
import { getApiBaseUrl } from '../../utils/apiConfig';
import type {
	ComplaintReason,
	ComplaintRecord,
	ComplaintResolution,
} from '../../types/complaintTypes';
import {
	COMPLAINT_REASON_OPTIONS,
	COMPLAINT_RESOLUTION_OPTIONS,
	getComplaintReasonLabel,
	getComplaintResolutionLabel,
	getComplaintStatusMeta,
	getComplaintStepIndex,
	parseComplaintImages,
} from '../../utils/complaintUtils';
import '../../assets/styles/ComplaintModal.css';

const API_URL = getApiBaseUrl();

interface ComplaintModalProps {
	isOpen: boolean;
	onClose: () => void;
	orderId: number;
	orderCode?: string;
	token: string;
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

const ComplaintModal: React.FC<ComplaintModalProps> = ({
	isOpen,
	onClose,
	orderId,
	orderCode,
	token,
	existingData,
	onSuccess,
}) => {
	const { showToast } = useToast();
	const [reason, setReason] = useState<ComplaintReason>('DAMAGED');
	const [requestedResolution, setRequestedResolution] = useState<ComplaintResolution>('REPLACE');
	const [description, setDescription] = useState('');
	const [images, setImages] = useState<File[]>([]);
	const [video, setVideo] = useState<File | null>(null);
	const [previewImgs, setPreviewImgs] = useState<string[]>([]);
	const [previewVid, setPreviewVid] = useState<string | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

	useEffect(() => {
		if (isOpen && !existingData) {
			setReason('DAMAGED');
			setRequestedResolution('REPLACE');
			setDescription('');
			setImages([]);
			setVideo(null);
			setPreviewImgs([]);
			setPreviewVid(null);
			setIsSubmitting(false);
		}
		if (!isOpen) {
			setLightboxUrl(null);
		}
	}, [isOpen, existingData]);

	const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files) {
			const files = Array.from(e.target.files);
			if (images.length + files.length > 5) {
				showToast('Tối đa 5 hình ảnh minh chứng.', 'warning');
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

	const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files && e.target.files[0]) {
			const file = e.target.files[0];
			if (file.size > 50 * 1024 * 1024) {
				showToast('Video minh chứng phải nhỏ hơn 50MB.', 'warning');
				return;
			}
			if (previewVid) URL.revokeObjectURL(previewVid);
			setVideo(file);
			setPreviewVid(URL.createObjectURL(file));
		}
		e.target.value = '';
	};

	const removeMedia = (index: number, type: 'image' | 'video') => {
		if (type === 'image') {
			const newImgs = [...images];
			newImgs.splice(index, 1);
			setImages(newImgs);
			const newPre = [...previewImgs];
			URL.revokeObjectURL(newPre[index]);
			newPre.splice(index, 1);
			setPreviewImgs(newPre);
		} else {
			setVideo(null);
			if (previewVid) URL.revokeObjectURL(previewVid);
			setPreviewVid(null);
		}
	};

	const uploadToBackend = async (file: File, isVideo = false): Promise<string> => {
		const formData = new FormData();
		formData.append('image', file);
		formData.append('uploadType', 'complaint_media');
		const endpoint = isVideo ? `${API_URL}/upload/media` : `${API_URL}/upload`;
		const res = await axios.post<{ imageUrl: string }>(endpoint, formData, {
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
		if (description.trim().length < 10) {
			showToast('Vui lòng mô tả chi tiết vấn đề (tối thiểu 10 ký tự).', 'warning');
			return;
		}

		setIsSubmitting(true);
		try {
			const imageUrls = await Promise.all(images.map((img) => uploadToBackend(img, false)));
			let videoUrl: string | null = null;
			if (video) {
				videoUrl = await uploadToBackend(video, true);
			}

			await axios.post(
				`${API_URL}/complaints/create`,
				{
					orderId,
					reason,
					requestedResolution,
					description: description.trim(),
					images: imageUrls,
					video: videoUrl,
				},
				{ headers: { Authorization: `Bearer ${token}` } },
			);

			showToast('Gửi khiếu nại thành công! StoryVerse sẽ phản hồi sớm nhất.', 'success');
			onSuccess();
			onClose();
		} catch (error: unknown) {
			console.error('Complaint Error:', error);
			let errMsg = 'Lỗi gửi khiếu nại. Vui lòng thử lại.';
			if (axios.isAxiosError<{ message?: string; error?: string }>(error)) {
				errMsg = error.response?.data?.message || error.response?.data?.error || errMsg;
			}
			showToast(errMsg, 'error');
		} finally {
			setIsSubmitting(false);
		}
	};

	if (!isOpen) return null;

	const displayOrderCode = orderCode || `#${orderId}`;

	if (existingData) {
		const proofImages = parseComplaintImages(existingData.images);
		const statusMeta = getComplaintStatusMeta(existingData.status);
		const activeStep = getComplaintStepIndex(existingData.status);
		const isRejected = existingData.status === 'REJECTED';
		const isResolved = existingData.status === 'RESOLVED';

		const steps = [
			{ label: 'Đã tiếp nhận', sub: formatDateTime(existingData.createdAt) },
			{ label: 'Đang xác minh', sub: 'Kiểm tra đơn & minh chứng' },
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
								<MessageSquareWarning size={20} />
								<div>
									<h3>Chi tiết khiếu nại</h3>
									<span className="cm-header-sub">Đơn hàng {displayOrderCode}</span>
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

							<div className="cm-stepper" aria-label="Tiến độ giải quyết khiếu nại">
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
									<span className="cm-meta-label">Lý do khiếu nại</span>
									<strong className="cm-meta-value">
										{getComplaintReasonLabel(existingData.reason)}
									</strong>
								</div>
								<div className="cm-meta-box">
									<span className="cm-meta-label">Phương án bạn đề xuất</span>
									<strong className="cm-meta-value">
										{getComplaintResolutionLabel(existingData.requestedResolution)}
									</strong>
								</div>
							</div>

							<div className="cm-section">
								<label>Mô tả chi tiết của bạn</label>
								<div className="cm-text-content">{existingData.description}</div>
							</div>

							{(proofImages.length > 0 || existingData.video) && (
								<div className="cm-section">
									<label>Minh chứng đã gửi ({proofImages.length} ảnh)</label>
									<div className="cm-gallery">
										{proofImages.map((src, i) => (
											<button
												type="button"
												key={`${src}-${i}`}
												className="cm-preview-item cm-preview-item--clickable"
												onClick={() => setLightboxUrl(src)}
												title="Nhấn để phóng to ảnh"
											>
												<img src={src} alt={`Minh chứng ${i + 1}`} />
												<span className="cm-zoom-hint">
													<ZoomIn size={14} />
												</span>
											</button>
										))}
										{existingData.video && (
											<div className="cm-preview-item video">
												<video src={existingData.video} controls />
											</div>
										)}
									</div>
								</div>
							)}

							{(existingData.resolutionType || existingData.adminReply) && (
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
												{getComplaintResolutionLabel(existingData.resolutionType)}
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
							alt="Ảnh minh chứng phóng to"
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
							<h3>Gửi yêu cầu khiếu nại</h3>
							<span className="cm-header-sub">Đơn hàng {displayOrderCode}</span>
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
						<div className="cm-flow-guide-title">Quy trình giải quyết khiếu nại</div>
						<ol className="cm-flow-guide-steps">
							<li>
								<strong>Bước 1:</strong> Chọn lý do, phương án mong muốn và đính kèm
								ảnh/video mở hộp.
							</li>
							<li>
								<strong>Bước 2:</strong> Đội ngũ StoryVerse tiếp nhận và xác minh
								trong vòng 24–48 giờ.
							</li>
							<li>
								<strong>Bước 3:</strong> Nhận thông báo kết quả (đổi mới/gửi bù hoặc
								hoàn tiền) ngay trên đơn hàng.
							</li>
						</ol>
					</div>

					<div className="cm-section">
						<label htmlFor="cm-reason">
							Lý do khiếu nại <span className="required">*</span>
						</label>
						<select
							id="cm-reason"
							className="cm-select"
							value={reason}
							onChange={(e) => setReason(e.target.value as ComplaintReason)}
						>
							{COMPLAINT_REASON_OPTIONS.map((opt) => (
								<option key={opt.value} value={opt.value}>
									{opt.label}
								</option>
							))}
						</select>
					</div>

					<div className="cm-section">
						<label htmlFor="cm-resolution">
							Phương án hỗ trợ mong muốn <span className="required">*</span>
						</label>
						<select
							id="cm-resolution"
							className="cm-select"
							value={requestedResolution}
							onChange={(e) =>
								setRequestedResolution(e.target.value as ComplaintResolution)
							}
						>
							{COMPLAINT_RESOLUTION_OPTIONS.map((opt) => (
								<option key={opt.value} value={opt.value}>
									{opt.label}
								</option>
							))}
						</select>
					</div>

					<div className="cm-section">
						<label htmlFor="cm-description">
							Mô tả chi tiết vấn đề <span className="required">*</span>
						</label>
						<textarea
							id="cm-description"
							className="cm-textarea"
							value={description}
							onChange={(e) => setDescription(e.target.value)}
							placeholder="Ví dụ: Tập 3 bị rách bìa sau và thiếu tập 5 so với đơn đặt..."
						/>
						<span className="cm-field-hint">
							Tối thiểu 10 ký tự ({description.trim().length} ký tự)
						</span>
					</div>

					<div className="cm-section">
						<label>Minh chứng (Ảnh tối đa 5 tấm, Video &lt; 50MB)</label>
						<div className="cm-upload-group">
							<label
								className={`cm-upload-btn ${images.length >= 5 ? 'disabled' : ''}`}
							>
								<ImageIcon size={16} /> Thêm ảnh ({images.length}/5)
								<input
									type="file"
									accept="image/jpeg,image/png,image/gif,image/webp"
									multiple
									onChange={handleImageChange}
									hidden
									disabled={images.length >= 5}
								/>
							</label>
							<label className={`cm-upload-btn ${video ? 'disabled' : ''}`}>
								<Video size={16} /> {video ? 'Đã chọn 1 video' : 'Thêm video'}
								<input
									type="file"
									accept="video/mp4,video/webm,video/quicktime"
									onChange={handleVideoChange}
									hidden
									disabled={Boolean(video)}
								/>
							</label>
						</div>

						{(previewImgs.length > 0 || previewVid) && (
							<div className="cm-gallery">
								{previewImgs.map((src, i) => (
									<div key={src} className="cm-preview-item">
										<img src={src} alt={`Ảnh xem trước ${i + 1}`} />
										<button
											type="button"
											className="cm-remove-btn"
											onClick={() => removeMedia(i, 'image')}
											aria-label="Xóa ảnh"
										>
											<X size={12} />
										</button>
									</div>
								))}
								{previewVid && (
									<div className="cm-preview-item video">
										<video src={previewVid} controls />
										<button
											type="button"
											className="cm-remove-btn"
											onClick={() => removeMedia(0, 'video')}
											aria-label="Xóa video"
										>
											<X size={12} />
										</button>
									</div>
								)}
							</div>
						)}
					</div>

					<div className="cm-footer">
						<button type="button" className="cm-btn cancel" onClick={onClose}>
							Hủy bỏ
						</button>
						<button type="submit" className="cm-btn submit" disabled={isSubmitting}>
							{isSubmitting ? 'Đang tải minh chứng & gửi...' : 'Gửi khiếu nại'}
						</button>
					</div>
				</form>
			</div>
		</div>
	);
};

export default ComplaintModal;
