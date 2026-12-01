import React from 'react';
import {
	X,
	HelpCircle,
	SlidersHorizontal,
	Sparkles,
	Users,
	StickyNote,
	Bookmark,
	Flame,
	Keyboard,
} from 'lucide-react';

interface ReaderHelpModalProps {
	isOpen: boolean;
	onClose: () => void;
}

const GUIDE_ITEMS = [
	{
		icon: SlidersHorizontal,
		title: 'Cài đặt đọc, Tự động cuộn & Bảo vệ mắt',
		points: [
			'Chuyển giữa Cuộn dọc (Webtoon) và Lật từng trang (Manga).',
			'Bật Tự động cuộn với tốc độ tinh chỉnh theo bước 0.25x (từ 0.25x đến 5x).',
			'Chọn bộ lọc bảo vệ mắt (Ánh sáng ấm, Giấy cổ điển, Dịu mắt đêm), chỉnh độ sáng và độ rộng khung truyện.',
		],
	},
	{
		icon: Keyboard,
		title: 'Chế độ tập trung (Zen Mode) & Phím tắt',
		points: [
			'Nhấp đúp vào vùng ảnh truyện để ẩn/hiện toàn bộ thanh công cụ.',
			'Chế độ Lật từng trang: nhấn phím ← / → hoặc chạm mép trái/phải ảnh để chuyển trang.',
			'Nhấn Esc để thoát chế độ tập trung, dừng tự cuộn hoặc đóng bảng đang mở.',
			'Kéo thanh trượt ở đáy màn hình để nhảy nhanh tới trang bất kỳ.',
		],
	},
	{
		icon: Bookmark,
		title: 'Đánh dấu & Ghi chú theo trang',
		points: [
			'Vị trí trang đang đọc được tự động lưu, hoặc bấm Đánh dấu để lưu ngay.',
			'Bấm Ghi chú để lưu lại chi tiết hay / giả thuyết ở đúng trang đang xem.',
			'Trên màn hình rộng, ghi chú sẽ hiển thị trực tiếp bên lề phải ngay cạnh trang đó.',
		],
	},
	{
		icon: Sparkles,
		title: 'Danmaku (Chữ chạy cảm xúc)',
		points: [
			'Bấm nút Danmaku góc dưới phải hoặc bật gắn T.X ở khung bình luận để thả cảm xúc cho trang hiện tại.',
			'Mỗi Danmaku chỉ lướt qua màn hình 1 lần và tự động xoá sau 5 phút để giữ không gian đọc gọn gàng.',
			'Có thể bật/tắt hiển thị Danmaku bất kỳ lúc nào trong mục Cài đặt.',
		],
	},
	{
		icon: Users,
		title: 'Đọc chung cùng bạn bè (Read Party)',
		points: [
			'Bấm Đọc chung → Tạo phòng đọc mới rồi Copy mã phòng (6 ký tự) gửi bạn bè nhập vào.',
			'Với chương có phí, chỉ những người đã mở khóa chương mới có thể tham gia phòng.',
			'Chủ phòng lướt trang hoặc chuyển chương sẽ đồng bộ mượt cho cả phòng; thành viên sẽ được khóa cuộn để không bị lệch nhịp, vẫn có thể chat nhóm và thả emoji.',
		],
	},
	{
		icon: Flame,
		title: 'Thưởng đọc truyện & Chuỗi ngày đọc (Streak)',
		points: [
			'Khi đọc tối thiểu 80% số trang của chương (ít nhất 10 giây), hệ thống tự cộng Xu & EXP.',
			'Đọc đều đặn mỗi ngày để tích luỹ chuỗi ngày đọc liên tiếp 🔥 và nhận thêm Xu thưởng.',
		],
	},
];

const ReaderHelpModal: React.FC<ReaderHelpModalProps> = ({ isOpen, onClose }) => {
	if (!isOpen) return null;

	return (
		<div className="reader-help-backdrop" onClick={onClose}>
			<div
				className="reader-help-modal"
				onClick={(e) => e.stopPropagation()}
				role="dialog"
				aria-modal="true"
				aria-label="Hướng dẫn sử dụng trang đọc truyện"
			>
				<div className="reader-help-header">
					<div className="reader-help-title">
						<span className="reader-help-icon">
							<HelpCircle size={18} />
						</span>
						<div>
							<h3>Hướng dẫn trang đọc truyện</h3>
							<p>Mẹo sử dụng nhanh các tính năng trên StoryVerse</p>
						</div>
					</div>
					<button
						type="button"
						className="reader-drawer-close"
						onClick={onClose}
						title="Đóng hướng dẫn"
					>
						<X size={18} />
					</button>
				</div>

				<div className="reader-help-grid">
					{GUIDE_ITEMS.map((item) => {
						const Icon = item.icon;
						return (
							<div key={item.title} className="reader-help-card">
								<div className="reader-help-card-head">
									<Icon size={16} className="reader-help-card-icon" />
									<h4>{item.title}</h4>
								</div>
								<ul>
									{item.points.map((point) => (
										<li key={point}>{point}</li>
									))}
								</ul>
							</div>
						);
					})}
				</div>

				<div className="reader-help-footer">
					<span className="reader-help-tip">
						<StickyNote size={14} /> Bạn có thể mở lại hướng dẫn này bất kỳ lúc nào qua
						nút <strong>?</strong> trên thanh công cụ.
					</span>
					<button type="button" className="reader-party-primary-btn" onClick={onClose}>
						Đã hiểu
					</button>
				</div>
			</div>
		</div>
	);
};

export default ReaderHelpModal;
