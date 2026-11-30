import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ImagePlus, MessageSquare, PackageCheck, Send, Star, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import { type Review } from '../../types/comicTypes';
import '../../assets/styles/ReviewSection.css';

interface ReviewSectionProps {
	comicId: number;
	comicTitle: string;
	isDigital?: boolean;
}

const MIN_COMMENT_LENGTH = 3;
const MAX_REVIEW_IMAGES = 3;
const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
const TOKEN_STORAGE_KEY = 'storyverse_token';

const RATING_LABELS: Record<number, string> = {
	1: 'Rất tệ',
	2: 'Chưa hài lòng',
	3: 'Bình thường',
	4: 'Hài lòng',
	5: 'Tuyệt vời',
};

interface ExtendedReview extends Review {
	images?: string[];
	video?: string;
}

const ReviewSection: React.FC<ReviewSectionProps> = ({
	comicId,
	comicTitle,
	isDigital = true,
}) => {
	const { currentUser } = useAuth();
	const { showNotification } = useNotification();
	const [reviews, setReviews] = useState<ExtendedReview[]>([]);
	const [newComment, setNewComment] = useState('');
	const [newRating, setNewRating] = useState(5);
	const [hoverRating, setHoverRating] = useState(0);

	const [reviewImages, setReviewImages] = useState<File[]>([]);
	const [isSubmitting, setIsSubmitting] = useState(false);

	const imagePreviewUrls = useMemo(
		() => reviewImages.map((file) => URL.createObjectURL(file)),
		[reviewImages],
	);

	useEffect(() => {
		return () => {
			imagePreviewUrls.forEach((url) => URL.revokeObjectURL(url));
		};
	}, [imagePreviewUrls]);

	const fetchReviews = useCallback(async () => {
		try {
			const response = await fetch(`${API_URL}/comics/${comicId}/reviews`);
			if (!response.ok) {
				throw new Error('Failed to fetch reviews');
			}
			const data: ExtendedReview[] = await response.json();
			setReviews(data);
		} catch (error) {
			console.error('Error loading reviews:', error);
			setReviews([]);
		}
	}, [comicId]);

	useEffect(() => {
		fetchReviews();
	}, [fetchReviews]);

	const averageRating =
		reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;
	const roundedRating = Math.round(averageRating * 10) / 10;

	const ratingBreakdown = useMemo(() => {
		return [5, 4, 3, 2, 1].map((star) => {
			const count = reviews.filter((r) => Math.round(r.rating) === star).length;
			const percentage = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
			return { star, count, percentage };
		});
	}, [reviews]);

	const renderStars = useCallback((rating: number, size: 'sm' | 'md' = 'md') => {
		const fullStars = Math.floor(rating);
		const hasHalfStar = rating - fullStars >= 0.5;
		const iconSize = size === 'sm' ? 15 : 20;

		return Array.from({ length: 5 }, (_, index) => {
			const starValue = index + 1;
			let fillStyle: 'full' | 'half' | 'none' = 'none';

			if (starValue <= fullStars) {
				fillStyle = 'full';
			} else if (starValue === fullStars + 1 && hasHalfStar) {
				fillStyle = 'half';
			}

			return (
				<Star
					key={index}
					size={iconSize}
					className={`review-star-svg ${fillStyle !== 'none' ? 'filled' : 'empty'}`}
					fill={
						fillStyle === 'full'
							? '#ffc107'
							: fillStyle === 'half'
								? 'url(#half-fill-summary)'
								: 'none'
					}
					stroke={fillStyle !== 'none' ? '#ffc107' : 'currentColor'}
				/>
			);
		});
	}, []);

	const halfStarGradient = (
		<svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
			<defs>
				<linearGradient id="half-fill-summary" x1="0%" y1="0%" x2="100%" y2="0%">
					<stop offset="50%" stopColor="#ffc107" stopOpacity="1" />
					<stop offset="50%" stopColor="transparent" stopOpacity="1" />
				</linearGradient>
			</defs>
		</svg>
	);

	const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files) {
			const filesArray = Array.from(e.target.files);
			if (reviewImages.length + filesArray.length > MAX_REVIEW_IMAGES) {
				showNotification(`Chỉ được chọn tối đa ${MAX_REVIEW_IMAGES} ảnh.`, 'warning');
				e.target.value = '';
				return;
			}
			setReviewImages((prev) => [...prev, ...filesArray]);
			e.target.value = '';
		}
	};

	const removeImage = (index: number) => {
		setReviewImages((prev) => prev.filter((_, i) => i !== index));
	};

	const handleSubmitReview = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!currentUser) {
			showNotification('Vui lòng đăng nhập để gửi đánh giá.', 'warning');
			return;
		}
		if (newComment.trim().length < MIN_COMMENT_LENGTH) {
			showNotification(`Bình luận phải có ít nhất ${MIN_COMMENT_LENGTH} ký tự.`, 'warning');
			return;
		}

		const token = localStorage.getItem(TOKEN_STORAGE_KEY);
		if (!token) {
			showNotification('Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.', 'error');
			return;
		}

		setIsSubmitting(true);
		try {
			const formData = new FormData();
			formData.append('rating', newRating.toString());
			formData.append('comment', newComment.trim());

			reviewImages.forEach((img) => formData.append('images', img));

			const response = await fetch(`${API_URL}/comics/${comicId}/reviews`, {
				method: 'POST',
				headers: {
					Authorization: `Bearer ${token}`,
				},
				body: formData,
			});

			const newReviewData = await response.json();

			if (!response.ok) {
				throw new Error(newReviewData.error || 'Không thể gửi đánh giá');
			}

			fetchReviews();

			setNewComment('');
			setNewRating(5);
			setHoverRating(0);
			setReviewImages([]);
			showNotification('Đánh giá của bạn đã được gửi thành công!', 'success');
		} catch (error: unknown) {
			const message = error instanceof Error ? error.message : 'Lỗi khi gửi đánh giá.';
			console.error('Lỗi gửi đánh giá:', error);
			showNotification(message, 'error');
		} finally {
			setIsSubmitting(false);
		}
	};

	const activeRating = hoverRating || newRating;

	const getInitials = (name?: string) => {
		if (!name) return '?';
		return name.trim().charAt(0).toUpperCase();
	};

	return (
		<section className="review-section">
			{halfStarGradient}

			<div className="review-section-header">
				<div className="review-title-group">
					<span className="review-title-accent" aria-hidden="true" />
					<h2>Đánh giá về &ldquo;{comicTitle}&rdquo;</h2>
				</div>
				<span className="review-total-badge">{reviews.length} đánh giá</span>
			</div>

			<div className="rating-summary">
				<div className="rating-score-box">
					<div className="average-rating">
						{roundedRating.toFixed(1)}
						<span className="average-rating-max">/5</span>
					</div>
					<div className="star-rating">{renderStars(roundedRating)}</div>
					<p className="rating-count-text">
						{reviews.length > 0
							? `Dựa trên ${reviews.length} lượt đánh giá`
							: 'Chưa có đánh giá nào'}
					</p>
				</div>

				<div className="rating-breakdown">
					{ratingBreakdown.map(({ star, count, percentage }) => (
						<div key={star} className="rating-bar-row">
							<span className="rating-bar-label">
								{star}
								<Star size={12} fill="#ffc107" stroke="#ffc107" />
							</span>
							<div className="rating-bar-track">
								<div
									className="rating-bar-fill"
									style={{ width: `${percentage}%` }}
								/>
							</div>
							<span className="rating-bar-count">{count}</span>
						</div>
					))}
				</div>
			</div>

			{reviews.length > 0 ? (
				<div className="review-list">
					{reviews.map((review) => {
						const hasImages = Boolean(review.images && review.images.length > 0);
						const hasVideo = !isDigital && Boolean(review.video);

						return (
							<article key={review.id} className="review-item">
								<div className="review-header">
									<div className="review-author-info">
										{review.avatarUrl ? (
											<img
												src={review.avatarUrl}
												alt={review.fullName}
												className="review-avatar"
											/>
										) : (
											<div className="review-avatar review-avatar-fallback">
												{getInitials(review.fullName)}
											</div>
										)}
										<div className="review-author-meta">
											<span className="review-author">{review.fullName}</span>
											<div className="star-rating review-item-stars">
												{renderStars(review.rating, 'sm')}
											</div>
										</div>
									</div>
									<time className="review-date">
										{new Date(review.createdAt).toLocaleDateString('vi-VN')}
									</time>
								</div>

								<p className="review-text">{review.comment}</p>

								{(hasImages || hasVideo) && (
									<div className="review-media-gallery">
										{review.images?.map((img, idx) => (
											<img
												key={idx}
												src={img}
												alt={`Ảnh đánh giá ${idx + 1}`}
												className="review-img-thumb"
												onClick={() => window.open(img, '_blank')}
											/>
										))}
										{hasVideo && review.video && (
											<div className="review-video-thumb">
												<video src={review.video} controls />
											</div>
										)}
									</div>
								)}
							</article>
						);
					})}
				</div>
			) : (
				<div className="review-empty-state">
					<MessageSquare size={28} />
					<p>Chưa có đánh giá nào cho truyện này. Hãy là người đầu tiên chia sẻ cảm nhận!</p>
				</div>
			)}

			{isDigital ? (
				<div className="review-form-container">
					<h3>Viết đánh giá của bạn</h3>
					{currentUser ? (
						<form onSubmit={handleSubmitReview} className="review-form">
							<div className="review-rating-picker">
								<span className="review-rating-label">Chấm điểm:</span>
								<div
									className="star-rating interactive-stars"
									onMouseLeave={() => setHoverRating(0)}
								>
									{Array.from({ length: 5 }, (_, index) => {
										const starValue = index + 1;
										const isActive = starValue <= activeRating;
										return (
											<button
												key={index}
												type="button"
												className={`star-picker-btn ${isActive ? 'active' : ''}`}
												onClick={() => setNewRating(starValue)}
												onMouseEnter={() => setHoverRating(starValue)}
												aria-label={`Đánh giá ${starValue} sao`}
											>
												<Star
													size={22}
													fill={isActive ? '#ffc107' : 'none'}
													stroke={isActive ? '#ffc107' : 'currentColor'}
												/>
											</button>
										);
									})}
								</div>
								<span className="review-rating-text">
									{RATING_LABELS[activeRating]}
								</span>
							</div>

							<textarea
								className="comment-box"
								placeholder="Chia sẻ cảm nhận của bạn về nội dung, nét vẽ của truyện..."
								value={newComment}
								onChange={(e) => setNewComment(e.target.value)}
								required
							/>

							{imagePreviewUrls.length > 0 && (
								<div className="media-preview-container">
									{imagePreviewUrls.map((url, idx) => (
										<div key={url} className="media-preview-item">
											<img src={url} alt={`Ảnh xem trước ${idx + 1}`} />
											<button
												type="button"
												className="remove-media-btn"
												onClick={() => removeImage(idx)}
												aria-label="Xóa ảnh"
											>
												<X size={13} />
											</button>
										</div>
									))}
								</div>
							)}

							<div className="review-form-footer">
								<div className="media-upload-section">
									<div className="upload-btn-wrapper">
										<label
											htmlFor="digi-img-upload"
											className={`upload-label ${reviewImages.length >= MAX_REVIEW_IMAGES ? 'disabled' : ''}`}
										>
											<ImagePlus size={16} />
											<span>
												Thêm ảnh ({reviewImages.length}/{MAX_REVIEW_IMAGES})
											</span>
										</label>
										<input
											id="digi-img-upload"
											type="file"
											accept="image/*"
											multiple
											onChange={handleImageChange}
											hidden
											disabled={reviewImages.length >= MAX_REVIEW_IMAGES}
										/>
									</div>
								</div>

								<button
									type="submit"
									className="submit-review-btn"
									disabled={
										newComment.trim().length < MIN_COMMENT_LENGTH ||
										isSubmitting
									}
								>
									<Send size={15} />
									<span>{isSubmitting ? 'Đang gửi...' : 'Gửi đánh giá'}</span>
								</button>
							</div>
						</form>
					) : (
						<p className="review-login-prompt">
							Vui lòng{' '}
							<Link to="/login" className="review-login-link">
								đăng nhập
							</Link>{' '}
							để gửi đánh giá của bạn.
						</p>
					)}
				</div>
			) : (
				<div className="review-notice-box">
					<PackageCheck size={22} className="review-notice-icon" />
					<p>
						Đối với truyện giấy, bạn vui lòng mua hàng và đánh giá (có thể kèm ảnh và
						video mở hộp) tại mục <strong>Lịch sử đơn hàng</strong> để đảm bảo tính xác
						thực.
					</p>
				</div>
			)}
		</section>
	);
};

export default ReviewSection;
