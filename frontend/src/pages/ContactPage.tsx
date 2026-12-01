import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
	ArrowUpRight,
	Check,
	Clock,
	Copy,
	HelpCircle,
	Loader2,
	Mail,
	MapPin,
	MessageSquareText,
	Phone,
	Send,
	Sparkles,
} from 'lucide-react';
import { FaDiscord, FaFacebookF, FaInstagram, FaYoutube } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import '../assets/styles/ContactPage.css';

const API_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const QUICK_TOPICS = [
	'Hỗ trợ tài khoản',
	'Nạp Xu & Thanh toán',
	'Đơn hàng truyện giấy',
	'Báo lỗi kỹ thuật',
	'Góp ý & Hợp tác',
] as const;

const SOCIAL_LINKS = [
	{
		name: 'Facebook',
		href: 'https://facebook.com',
		className: 'is-facebook',
		icon: FaFacebookF,
	},
	{
		name: 'Instagram',
		href: 'https://instagram.com',
		className: 'is-instagram',
		icon: FaInstagram,
	},
	{
		name: 'YouTube',
		href: 'https://youtube.com',
		className: 'is-youtube',
		icon: FaYoutube,
	},
	{
		name: 'Discord',
		href: 'https://discord.com',
		className: 'is-discord',
		icon: FaDiscord,
	},
] as const;

const EASE_STANDARD: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface ContactFormData {
	name: string;
	email: string;
	subject: string;
	message: string;
}

const ContactPage: React.FC = () => {
	const { currentUser } = useAuth();
	const { showToast } = useToast();

	const [formData, setFormData] = useState<ContactFormData>({
		name: '',
		email: '',
		subject: '',
		message: '',
	});
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);

	useEffect(() => {
		if (!currentUser) return;
		setFormData((prev) => ({
			...prev,
			name: prev.name || currentUser.fullName || '',
			email: prev.email || currentUser.email || '',
		}));
	}, [currentUser]);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ ...prev, [name]: value }));
	};

	const handleTopicSelect = (topic: string) => {
		setFormData((prev) => ({ ...prev, subject: topic }));
	};

	const handleCopy = async (value: string, field: 'email' | 'phone', label: string) => {
		try {
			await navigator.clipboard.writeText(value);
			setCopiedField(field);
			showToast(`Đã sao chép ${label}`, 'success', 2000);
			setTimeout(() => {
				setCopiedField((prev) => (prev === field ? null : prev));
			}, 2000);
		} catch {
			showToast('Không thể sao chép vào bộ nhớ tạm.', 'warning');
		}
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		const trimmed = {
			name: formData.name.trim(),
			email: formData.email.trim(),
			subject: formData.subject.trim(),
			message: formData.message.trim(),
		};

		if (!trimmed.name || !trimmed.email || !trimmed.message) {
			showToast('Vui lòng điền đầy đủ họ tên, email và nội dung tin nhắn.', 'warning');
			return;
		}

		setIsSubmitting(true);

		try {
			const response = await fetch(`${API_URL}/contact`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(trimmed),
			});

			const data: { message?: string } = await response.json().catch(() => ({}));

			if (response.ok) {
				showToast(
					'Gửi tin nhắn thành công! Đội ngũ StoryVerse sẽ phản hồi sớm nhất.',
					'success',
				);
				setFormData({
					name: currentUser?.fullName || '',
					email: currentUser?.email || '',
					subject: '',
					message: '',
				});
			} else {
				showToast(data.message || 'Không thể gửi tin nhắn. Vui lòng thử lại.', 'warning');
			}
		} catch (error) {
			console.error('Error submitting contact form:', error);
			showToast('Lỗi kết nối máy chủ. Vui lòng thử lại sau.', 'error');
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<div className="contact-page">
			<section className="contact-hero">
				<motion.div
					className="contact-hero-inner"
					initial={{ opacity: 0, y: 18 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.55, ease: EASE_STANDARD }}
				>
					<span className="contact-hero-badge">
						<Sparkles size={14} aria-hidden="true" />
						Trung tâm Hỗ trợ StoryVerse
					</span>
					<h1 className="contact-hero-title">Liên hệ &amp; Hỗ trợ</h1>
					<p className="contact-hero-desc">
						Đội ngũ StoryVerse luôn sẵn sàng lắng nghe góp ý và hỗ trợ bạn về tài khoản,
						đơn hàng hay trải nghiệm đọc truyện.
					</p>
					<div className="contact-hero-meta">
						<span className="contact-meta-pill">
							<Clock size={15} aria-hidden="true" />
							Phản hồi trong vòng 24 giờ
						</span>
						<span className="contact-meta-pill">
							<MessageSquareText size={15} aria-hidden="true" />
							Hỗ trợ 08:00 – 22:00 hằng ngày
						</span>
					</div>
				</motion.div>
			</section>

			<div className="contact-container">
				<div className="contact-grid">
					<motion.aside
						className="contact-sidebar"
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.55, delay: 0.08, ease: EASE_STANDARD }}
					>
						<div className="contact-card">
							<h2 className="contact-card-title">Thông tin liên lạc</h2>
							<p className="contact-card-subtitle">
								Chọn kênh thuận tiện nhất để kết nối trực tiếp với chúng tôi.
							</p>

							<div className="contact-info-list">
								<div className="contact-info-row">
									<div className="contact-info-icon" aria-hidden="true">
										<Mail size={18} />
									</div>
									<div className="contact-info-body">
										<span className="contact-info-label">Email hỗ trợ</span>
										<a
											href="mailto:support@storyverse.com"
											className="contact-info-value"
										>
											support@storyverse.com
										</a>
									</div>
									<button
										type="button"
										className="contact-copy-btn"
										onClick={() =>
											handleCopy(
												'support@storyverse.com',
												'email',
												'địa chỉ email',
											)
										}
										aria-label="Sao chép email hỗ trợ"
										title="Sao chép email"
									>
										{copiedField === 'email' ? (
											<Check size={15} />
										) : (
											<Copy size={15} />
										)}
									</button>
								</div>

								<div className="contact-info-row">
									<div className="contact-info-icon" aria-hidden="true">
										<Phone size={18} />
									</div>
									<div className="contact-info-body">
										<span className="contact-info-label">Hotline</span>
										<a href="tel:+84123456789" className="contact-info-value">
											+84 123 456 789
										</a>
									</div>
									<button
										type="button"
										className="contact-copy-btn"
										onClick={() =>
											handleCopy('+84123456789', 'phone', 'số điện thoại')
										}
										aria-label="Sao chép số điện thoại"
										title="Sao chép số điện thoại"
									>
										{copiedField === 'phone' ? (
											<Check size={15} />
										) : (
											<Copy size={15} />
										)}
									</button>
								</div>

								<div className="contact-info-row">
									<div className="contact-info-icon" aria-hidden="true">
										<MapPin size={18} />
									</div>
									<div className="contact-info-body">
										<span className="contact-info-label">Địa chỉ</span>
										<span className="contact-info-value is-static">
											Ký túc xá Khu B ĐHQG TP.HCM, Dĩ An, Bình Dương
										</span>
									</div>
								</div>
							</div>
						</div>

						<div className="contact-card contact-faq-card">
							<div className="contact-faq-header">
								<div className="contact-info-icon" aria-hidden="true">
									<HelpCircle size={18} />
								</div>
								<div>
									<h2 className="contact-card-title is-compact">
										Cần giải đáp nhanh?
									</h2>
									<p className="contact-card-subtitle is-compact">
										Xem câu trả lời cho các thắc mắc về Xu, đơn hàng và tài
										khoản.
									</p>
								</div>
							</div>
							<Link to="/faq" className="contact-faq-link">
								<span>Xem Câu hỏi thường gặp</span>
								<ArrowUpRight size={16} aria-hidden="true" />
							</Link>
						</div>

						<div className="contact-card">
							<h2 className="contact-card-title">Kết nối cộng đồng</h2>
							<p className="contact-card-subtitle">
								Theo dõi cập nhật truyện mới và sự kiện từ StoryVerse.
							</p>
							<div className="contact-social-grid">
								{SOCIAL_LINKS.map((social) => {
									const Icon = social.icon;
									return (
										<a
											key={social.name}
											href={social.href}
											target="_blank"
											rel="noreferrer"
											className={`contact-social-btn ${social.className}`}
											aria-label={social.name}
										>
											<Icon size={16} aria-hidden="true" />
											<span>{social.name}</span>
										</a>
									);
								})}
							</div>
						</div>
					</motion.aside>

					<motion.section
						className="contact-card contact-form-card"
						aria-labelledby="contact-form-heading"
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.55, delay: 0.14, ease: EASE_STANDARD }}
					>
						<div className="contact-form-header">
							<h2 id="contact-form-heading" className="contact-card-title">
								Gửi yêu cầu hỗ trợ
							</h2>
							<p className="contact-card-subtitle">
								Điền thông tin bên dưới để chúng tôi hỗ trợ bạn chính xác và nhanh
								chóng nhất.
							</p>
						</div>

						<div className="contact-topics">
							<span className="contact-topics-label">Chọn nhanh chủ đề:</span>
							<div className="contact-topic-list" role="group" aria-label="Chủ đề nhanh">
								{QUICK_TOPICS.map((topic) => {
									const isActive = formData.subject === topic;
									return (
										<button
											key={topic}
											type="button"
											className={`contact-topic-chip ${isActive ? 'is-active' : ''}`}
											onClick={() => handleTopicSelect(topic)}
											aria-pressed={isActive}
										>
											{topic}
										</button>
									);
								})}
							</div>
						</div>

						<form className="contact-form" onSubmit={handleSubmit}>
							<div className="contact-form-row">
								<div className="contact-field">
									<label htmlFor="contact-name" className="contact-label">
										Họ và tên <span className="contact-required">*</span>
									</label>
									<input
										type="text"
										id="contact-name"
										name="name"
										value={formData.name}
										onChange={handleChange}
										className="contact-input"
										placeholder="Nguyễn Văn A"
										autoComplete="name"
										required
									/>
								</div>

								<div className="contact-field">
									<label htmlFor="contact-email" className="contact-label">
										Email <span className="contact-required">*</span>
									</label>
									<input
										type="email"
										id="contact-email"
										name="email"
										value={formData.email}
										onChange={handleChange}
										className="contact-input"
										placeholder="example@email.com"
										autoComplete="email"
										required
									/>
								</div>
							</div>

							<div className="contact-field">
								<label htmlFor="contact-subject" className="contact-label">
									Chủ đề <span className="contact-required">*</span>
								</label>
								<input
									type="text"
									id="contact-subject"
									name="subject"
									value={formData.subject}
									onChange={handleChange}
									className="contact-input"
									placeholder="Bạn cần hỗ trợ về vấn đề gì?"
									required
								/>
							</div>

							<div className="contact-field">
								<div className="contact-label-row">
									<label htmlFor="contact-message" className="contact-label">
										Nội dung chi tiết <span className="contact-required">*</span>
									</label>
									<span className="contact-char-count">
										{formData.message.length}/2000
									</span>
								</div>
								<textarea
									id="contact-message"
									name="message"
									value={formData.message}
									onChange={handleChange}
									className="contact-textarea"
									placeholder="Mô tả chi tiết vấn đề bạn đang gặp phải (kèm mã đơn hàng hoặc tên tài khoản nếu có)..."
									maxLength={2000}
									rows={5}
									required
								/>
							</div>

							<div className="contact-form-footer">
								<p className="contact-privacy-note">
									Thông tin của bạn chỉ được sử dụng để phản hồi yêu cầu hỗ trợ
									này.
								</p>
								<button
									type="submit"
									className="contact-submit-btn"
									disabled={isSubmitting}
								>
									{isSubmitting ? (
										<>
											<Loader2
												size={18}
												className="contact-spin"
												aria-hidden="true"
											/>
											<span>Đang gửi...</span>
										</>
									) : (
										<>
											<Send size={17} aria-hidden="true" />
											<span>Gửi tin nhắn</span>
										</>
									)}
								</button>
							</div>
						</form>
					</motion.section>
				</div>

				<motion.section
					className="contact-card contact-map-card"
					aria-labelledby="contact-map-heading"
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.55, delay: 0.2, ease: EASE_STANDARD }}
				>
					<div className="contact-map-header">
						<div>
							<h2 id="contact-map-heading" className="contact-card-title is-compact">
								Bản đồ chỉ dẫn
							</h2>
							<p className="contact-card-subtitle is-compact">
								Ký túc xá Khu B ĐHQG TP.HCM, TP. Dĩ An, Tỉnh Bình Dương
							</p>
						</div>
						<a
							href="https://maps.google.com/?q=K%C3%BD+t%C3%BAc+x%C3%A1+Khu+B+%C4%90HQG+TPHCM"
							target="_blank"
							rel="noreferrer"
							className="contact-map-external"
						>
							<span>Mở Google Maps</span>
							<ArrowUpRight size={16} aria-hidden="true" />
						</a>
					</div>

					<div className="contact-map-frame">
						<iframe
							title="Google Map KTX Khu B ĐHQG TP.HCM"
							src="https://maps.google.com/maps?q=K%C3%BD%20t%C3%BAc%20x%C3%A1%20Khu%20B%20%C4%90HQG%20TPHCM&t=&z=16&ie=UTF8&iwloc=&output=embed"
							width="100%"
							height="380"
							allowFullScreen
							loading="lazy"
							referrerPolicy="no-referrer-when-downgrade"
						/>
					</div>
				</motion.section>
			</div>
		</div>
	);
};

export default ContactPage;
