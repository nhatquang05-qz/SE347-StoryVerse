import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
	BookOpen,
	Code2,
	Eye,
	Gift,
	Mail,
	Rocket,
	RotateCcw,
	Send,
	Sparkles,
	Users,
	Wrench,
	Zap,
} from 'lucide-react';
import { useToast } from '../../contexts/ToastContext';
import ConfirmModal from '../popups/ConfirmModal';
import {
	NEWSLETTER_TEMPLATES,
	type NewsletterTemplate,
	type NewsletterTemplateIcon,
	STORYVERSE_EMAIL_LOGO_URL,
} from '../../utils/newsletterTemplates';
import '../../assets/styles/NewsletterManagement.css';
import { sanitizeHtml } from '../../utils/htmlSanitizer';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

interface SubscriberStats {
	totalSubscribers: number;
	activeSubscribers: number;
}

const renderTemplateIcon = (icon: NewsletterTemplateIcon) => {
	switch (icon) {
		case 'book':
			return <BookOpen size={18} />;
		case 'zap':
			return <Zap size={18} />;
		case 'gift':
			return <Gift size={18} />;
		case 'sparkles':
			return <Sparkles size={18} />;
		case 'rocket':
			return <Rocket size={18} />;
		case 'wrench':
			return <Wrench size={18} />;
	}
};

const NewsletterManagement: React.FC = () => {
	const [subject, setSubject] = useState('');
	const [content, setContent] = useState('');
	const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
	const [editorTab, setEditorTab] = useState<'edit' | 'preview'>('edit');
	const [loading, setLoading] = useState(false);
	const [showConfirm, setShowConfirm] = useState(false);
	const [stats, setStats] = useState<SubscriberStats | null>(null);
	const [statsLoading, setStatsLoading] = useState(true);

	const { showToast } = useToast();

	useEffect(() => {
		const fetchStats = async () => {
			try {
				const token = localStorage.getItem('storyverse_token');
				const res = await axios.get<SubscriberStats>(`${API_URL}/newsletter/stats`, {
					headers: token ? { Authorization: `Bearer ${token}` } : undefined,
				});
				setStats(res.data);
			} catch (error) {
				console.error('Không thể tải thống kê người đăng ký:', error);
			} finally {
				setStatsLoading(false);
			}
		};

		fetchStats();
	}, []);

	const handleSelectTemplate = (template: NewsletterTemplate) => {
		setSelectedTemplateId(template.id);
		setSubject(template.subject);
		setContent(template.content);
		showToast(`Đã áp dụng mẫu "${template.name}". Bạn có thể chỉnh sửa trước khi gửi.`, 'info');
	};

	const handleResetForm = () => {
		setSelectedTemplateId(null);
		setSubject('');
		setContent('');
		setEditorTab('edit');
	};

	const handlePreCheck = () => {
		if (!subject.trim() || !content.trim()) {
			showToast('Vui lòng nhập đầy đủ tiêu đề và nội dung email!', 'warning');
			return;
		}
		setShowConfirm(true);
	};

	const handleSendBroadcast = async () => {
		setLoading(true);
		try {
			const token = localStorage.getItem('storyverse_token');
			const res = await axios.post<{ message?: string }>(
				`${API_URL}/newsletter/broadcast`,
				{
					subject,
					content,
				},
				{
					headers: token ? { Authorization: `Bearer ${token}` } : undefined,
				},
			);
			showToast(res.data.message || 'Gửi Broadcast thành công!', 'success');
			setSubject('');
			setContent('');
			setSelectedTemplateId(null);
			setEditorTab('edit');
		} catch (error: unknown) {
			console.error(error);
			let msg = 'Gửi thất bại. Vui lòng kiểm tra server.';
			if (axios.isAxiosError(error)) {
				const data = error.response?.data as { message?: string; error?: string } | undefined;
				msg = data?.message || data?.error || msg;
			}
			showToast(msg, 'error');
		} finally {
			setLoading(false);
		}
	};

	const subscriberCountText = statsLoading
		? 'Đang tải...'
		: stats
			? `${stats.activeSubscribers} người đăng ký đang hoạt động`
			: 'Chưa kết nối được thống kê';

	return (
		<div className="newsletter-container">
			<div className="newsletter-header">
				<div>
					<h2 className="newsletter-title">
						<Mail size={22} /> Trạm Phát Tin (Newsletter)
					</h2>
					<p className="newsletter-desc">
						Chọn nhanh mẫu email có sẵn hoặc tự soạn thảo để gửi thông báo, khuyến mãi và
						tin tức mới nhất đến tất cả thành viên đã đăng ký nhận tin.
					</p>
				</div>
				<div className="newsletter-stats-badge" title="Số lượng email nhận tin đang kích hoạt">
					<Users size={16} />
					<span>{subscriberCountText}</span>
				</div>
			</div>

			<div className="newsletter-templates-section">
				<div className="newsletter-templates-header">
					<div>
						<h3 className="newsletter-section-title">Mẫu email có sẵn</h3>
						<p className="newsletter-section-subtitle">
							Nhấn vào một mẫu để điền sẵn tiêu đề và bố cục HTML, sau đó tùy chỉnh nội
							dung theo nhu cầu.
						</p>
					</div>
					{(selectedTemplateId || subject || content) && (
						<button
							type="button"
							className="newsletter-reset-btn"
							onClick={handleResetForm}
							disabled={loading}
						>
							<RotateCcw size={14} /> Soạn trắng
						</button>
					)}
				</div>

				<div className="newsletter-templates-grid">
					{NEWSLETTER_TEMPLATES.map((template) => {
						const isActive = selectedTemplateId === template.id;
						return (
							<button
								key={template.id}
								type="button"
								className={`newsletter-template-card ${isActive ? 'is-active' : ''}`}
								onClick={() => handleSelectTemplate(template)}
								disabled={loading}
							>
								<div className="newsletter-template-card-top">
									<span className="newsletter-template-icon">
										{renderTemplateIcon(template.icon)}
									</span>
									<span className="newsletter-template-category">
										{template.category}
									</span>
								</div>
								<div className="newsletter-template-name">{template.name}</div>
								<p className="newsletter-template-desc">{template.description}</p>
							</button>
						);
					})}
				</div>
			</div>

			<div className="newsletter-form-group">
				<label className="newsletter-label" htmlFor="newsletter-subject-input">
					Tiêu đề Email
				</label>
				<input
					id="newsletter-subject-input"
					type="text"
					className="newsletter-input"
					value={subject}
					onChange={(e) => setSubject(e.target.value)}
					placeholder="VD: [HOT] Sự kiện Giáng Sinh - Nhận quà miễn phí!"
					disabled={loading}
				/>
			</div>

			<div className="newsletter-form-group">
				<div className="newsletter-editor-toolbar">
					<label className="newsletter-label" htmlFor="newsletter-content-textarea">
						Nội dung (Hỗ trợ HTML)
					</label>
					<div className="newsletter-mode-tabs" role="tablist">
						<button
							type="button"
							role="tab"
							aria-selected={editorTab === 'edit'}
							className={`newsletter-mode-tab ${editorTab === 'edit' ? 'is-active' : ''}`}
							onClick={() => setEditorTab('edit')}
						>
							<Code2 size={14} /> Soạn thảo HTML
						</button>
						<button
							type="button"
							role="tab"
							aria-selected={editorTab === 'preview'}
							className={`newsletter-mode-tab ${editorTab === 'preview' ? 'is-active' : ''}`}
							onClick={() => setEditorTab('preview')}
						>
							<Eye size={14} /> Xem trước Email
						</button>
					</div>
				</div>

				{editorTab === 'edit' ? (
					<textarea
						id="newsletter-content-textarea"
						className="newsletter-textarea"
						rows={12}
						value={content}
						onChange={(e) => setContent(e.target.value)}
						placeholder="Nhập nội dung email tại đây...&#10;Có thể dùng thẻ: <b>in đậm</b>, <br>xuống dòng, <p>đoạn văn</p>..."
						disabled={loading}
					/>
				) : (
					<div className="newsletter-preview-shell">
						<div className="newsletter-preview-email">
							<div className="newsletter-preview-header">
								<img src={STORYVERSE_EMAIL_LOGO_URL} alt="StoryVerse Logo" />
							</div>
							<div className="newsletter-preview-body">
								<h3 className="newsletter-preview-subject">
									{subject.trim() || '(Chưa có tiêu đề email)'}
								</h3>
								{content.trim() ? (
									<div
										className="newsletter-preview-content"
										dangerouslySetInnerHTML={{ __html: sanitizeHtml(content) }}
									/>
								) : (
									<p className="newsletter-preview-empty">
										Chưa có nội dung. Hãy chọn một mẫu có sẵn phía trên hoặc nhập
										HTML để xem trước.
									</p>
								)}
							</div>
							<div className="newsletter-preview-footer">
								<p>
									Bạn nhận được email này vì đã đăng ký bản tin của{' '}
									<strong>StoryVerse</strong>.
								</p>
								<p>Dĩ An, Bình Dương, Việt Nam | support@storyverse.com</p>
								<p>&copy; {new Date().getFullYear()} StoryVerse. All rights reserved.</p>
							</div>
						</div>
					</div>
				)}

				<small className="newsletter-hint">
					Nội dung này sẽ được chèn vào khung template chuẩn của StoryVerse (kèm Logo và
					Footer).
				</small>
			</div>

			<div className="newsletter-actions">
				<button
					type="button"
					className="btn-broadcast"
					onClick={handlePreCheck}
					disabled={loading}
				>
					{loading ? (
						'Đang xử lý...'
					) : (
						<>
							<Send size={16} /> Gửi tin ngay
						</>
					)}
				</button>
			</div>

			<ConfirmModal
				isOpen={showConfirm}
				title="Xác nhận phát tin?"
				message={
					stats && stats.activeSubscribers > 0
						? `Bạn sắp gửi email đến ${stats.activeSubscribers} người dùng đã đăng ký. Hành động này không thể hoàn tác. Bạn chắc chắn chứ?`
						: 'Bạn sắp gửi email đến TOÀN BỘ người dùng đã đăng ký. Hành động này không thể hoàn tác. Bạn chắc chắn chứ?'
				}
				confirmText="Gửi ngay"
				cancelText="Hủy bỏ"
				onConfirm={handleSendBroadcast}
				onClose={() => setShowConfirm(false)}
			/>
		</div>
	);
};

export default NewsletterManagement;
