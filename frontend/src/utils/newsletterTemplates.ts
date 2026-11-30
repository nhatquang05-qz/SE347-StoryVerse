export type NewsletterTemplateIcon = 'book' | 'zap' | 'gift' | 'sparkles' | 'rocket' | 'wrench';

export interface NewsletterTemplate {
	id: string;
	name: string;
	category: string;
	description: string;
	icon: NewsletterTemplateIcon;
	subject: string;
	content: string;
}

export const STORYVERSE_EMAIL_LOGO_URL =
	'https://res.cloudinary.com/dyefom7du/image/upload/v1764951838/ld6yhb7jry6tcptfxmw5.png';

export const NEWSLETTER_TEMPLATES: NewsletterTemplate[] = [
	{
		id: 'new-release',
		name: 'Ra mắt truyện / Chương mới',
		category: 'Nội dung mới',
		description: 'Thông báo bộ truyện mới lên kệ hoặc chương mới vừa phát hành.',
		icon: 'book',
		subject: '[MỚI RA MẮT] Khám phá ngay bộ truyện cực hot trên StoryVerse!',
		content: `<p>Chào bạn đọc thân mến,</p>
<p>Tuần này trên <strong>StoryVerse</strong> vừa cập nhật tác phẩm mới cực kỳ hấp dẫn mà bạn không nên bỏ lỡ:</p>
<div style="background-color: #f8fafc; border-left: 4px solid #4f46e5; padding: 16px 20px; border-radius: 6px; margin: 18px 0;">
	<h3 style="margin: 0 0 8px 0; color: #1e293b;">Tên bộ truyện / Chương mới</h3>
	<p style="margin: 0 0 6px 0; color: #475569;"><strong>Thể loại:</strong> Hành động, Phiêu lưu, Giả tưởng</p>
	<p style="margin: 0; color: #475569;">Mô tả ngắn gọn điểm hấp dẫn nhất của bộ truyện hoặc tình tiết mới trong chương vừa ra mắt...</p>
</div>
<p>Đừng quên thêm vào <strong>Tủ truyện</strong> để nhận thông báo sớm nhất mỗi khi có chương mới nhé!</p>
<p style="text-align: center;">
	<a href="https://storyverse.vn" class="btn">Đọc ngay trên StoryVerse</a>
</p>`,
	},
	{
		id: 'flash-sale',
		name: 'Flash Sale & Khuyến mãi',
		category: 'Khuyến mãi',
		description: 'Quảng bá đợt Flash Sale truyện giấy, gói xu hoặc ưu đãi có thời hạn.',
		icon: 'zap',
		subject: '[FLASH SALE] Ưu đãi giảm sốc lên đến 50% — Chỉ trong hôm nay!',
		content: `<p>Chào bạn đọc của <strong>StoryVerse</strong>,</p>
<p>Cơn bão ưu đãi lớn nhất tháng đã chính thức đổ bộ! Nhanh tay săn ngay những đầu truyện yêu thích với mức giá không thể tốt hơn:</p>
<div style="background-color: #fef2f2; border: 1px dashed #ef4444; padding: 18px 20px; border-radius: 8px; margin: 18px 0; text-align: center;">
	<p style="margin: 0 0 6px 0; font-size: 14px; color: #b91c1c; font-weight: bold;">THỜI GIAN ÁP DỤNG</p>
	<p style="margin: 0 0 10px 0; font-size: 18px; color: #991b1b; font-weight: bold;">Từ 00:00 ngày DD/MM đến 23:59 ngày DD/MM</p>
	<p style="margin: 0; color: #7f1d1d;">Giảm đến <strong>50%</strong> cho truyện giấy &amp; tặng thêm <strong>20% Xu</strong> khi nạp gói!</p>
</div>
<ul style="padding-left: 20px; color: #334155;">
	<li>Số lượng ưu đãi có hạn cho từng đầu truyện.</li>
	<li>Áp dụng kèm voucher thành viên tại bước thanh toán.</li>
	<li>Hỗ trợ giao hàng nhanh trên toàn quốc.</li>
</ul>
<p style="text-align: center;">
	<a href="https://storyverse.vn" class="btn">Săn Flash Sale ngay</a>
</p>`,
	},
	{
		id: 'giftcode',
		name: 'Phát Giftcode tri ân',
		category: 'Quà tặng',
		description: 'Gửi mã Giftcode xu / quà tặng đặc biệt đến toàn bộ người đăng ký.',
		icon: 'gift',
		subject: '[QUÀ TẶNG] StoryVerse gửi tặng bạn mã Giftcode Xu miễn phí!',
		content: `<p>Chào bạn,</p>
<p>Cảm ơn bạn đã luôn đồng hành cùng <strong>StoryVerse</strong> trong suốt thời gian qua. Thay lời tri ân, chúng mình xin gửi tặng bạn một món quà nhỏ để mở khóa các chương truyện yêu thích:</p>
<div style="background-color: #eef2ff; border: 2px dashed #4f46e5; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
	<p style="margin: 0 0 6px 0; font-size: 13px; color: #4338ca; letter-spacing: 1px; font-weight: bold;">MÃ GIFTCODE CỦA BẠN</p>
	<p style="margin: 0 0 8px 0; font-size: 26px; font-weight: bold; color: #312e81; letter-spacing: 3px;">STORYVERSE2026</p>
	<p style="margin: 0; font-size: 13px; color: #4f46e5;">Hạn sử dụng: đến hết ngày DD/MM/YYYY (số lượng có hạn)</p>
</div>
<p><strong>Cách nhận quà:</strong> Đăng nhập StoryVerse &rarr; Vào mục <em>Nhập Giftcode</em> &rarr; Dán mã phía trên và nhấn <em>Đổi quà</em>.</p>
<p style="text-align: center;">
	<a href="https://storyverse.vn" class="btn">Nhập Giftcode ngay</a>
</p>`,
	},
	{
		id: 'community-event',
		name: 'Sự kiện cộng đồng',
		category: 'Cộng đồng',
		description: 'Mời thành viên tham gia minigame, cuộc thi sáng tạo hoặc sự kiện theo mùa.',
		icon: 'sparkles',
		subject: '[SỰ KIỆN] Tham gia thử thách cộng đồng StoryVerse — Rinh quà cực chất!',
		content: `<p>Xin chào các cư dân của vũ trụ <strong>StoryVerse</strong>,</p>
<p>Sự kiện cộng đồng tháng này đã chính thức mở cổng đăng ký! Hãy cùng bạn bè tham gia, chia sẻ đam mê truyện tranh và rinh về hàng loạt phần thưởng hấp dẫn:</p>
<div style="background-color: #f0fdf4; border-left: 4px solid #16a34a; padding: 16px 20px; border-radius: 6px; margin: 18px 0;">
	<p style="margin: 0 0 8px 0;"><strong>Tên sự kiện:</strong> [Điền tên sự kiện / minigame]</p>
	<p style="margin: 0 0 8px 0;"><strong>Thời gian:</strong> DD/MM/YYYY — DD/MM/YYYY</p>
	<p style="margin: 0;"><strong>Giải thưởng:</strong> Xu thưởng, khung avatar độc quyền và combo truyện giấy bản đặc biệt.</p>
</div>
<p>Chia sẻ bài viết của bạn tại mục <strong>Cộng đồng</strong> để tích điểm và leo bảng xếp hạng ngay hôm nay!</p>
<p style="text-align: center;">
	<a href="https://storyverse.vn/community" class="btn">Tham gia sự kiện</a>
</p>`,
	},
	{
		id: 'feature-update',
		name: 'Cập nhật tính năng mới',
		category: 'Sản phẩm',
		description: 'Giới thiệu tính năng vừa ra mắt và các cải thiện trải nghiệm đọc truyện.',
		icon: 'rocket',
		subject: '[CẬP NHẬT] Trải nghiệm tính năng mới vừa ra mắt trên StoryVerse!',
		content: `<p>Chào bạn đọc thân mến,</p>
<p>Đội ngũ <strong>StoryVerse</strong> luôn lắng nghe góp ý từ cộng đồng để nâng cấp trải nghiệm mỗi ngày. Trong bản cập nhật lần này, chúng mình mang đến cho bạn:</p>
<ul style="padding-left: 20px; color: #334155;">
	<li style="margin-bottom: 8px;"><strong>Lưu vị trí trang đọc tự động:</strong> Quay lại đúng trang bạn đang đọc dở trên mọi thiết bị.</li>
	<li style="margin-bottom: 8px;"><strong>Tối ưu tốc độ tải trang:</strong> Đọc truyện mượt mà hơn, giảm thời gian chờ tải ảnh.</li>
	<li><strong>Cải thiện giao diện Sáng / Tối:</strong> Bảo vệ mắt tốt hơn khi đọc truyện ban đêm.</li>
</ul>
<p>Hãy truy cập StoryVerse để trải nghiệm ngay và gửi phản hồi cho chúng mình nếu bạn có ý tưởng mới nhé!</p>
<p style="text-align: center;">
	<a href="https://storyverse.vn" class="btn">Khám phá ngay</a>
</p>`,
	},
	{
		id: 'maintenance',
		name: 'Thông báo bảo trì hệ thống',
		category: 'Hệ thống',
		description: 'Thông báo lịch bảo trì định kỳ hoặc nâng cấp máy chủ cho người dùng.',
		icon: 'wrench',
		subject: '[THÔNG BÁO] Lịch bảo trì nâng cấp hệ thống StoryVerse',
		content: `<p>Chào bạn đọc thân mến,</p>
<p>Để đảm bảo tốc độ truy cập ổn định và nâng cấp hạ tầng phục vụ cộng đồng tốt hơn, <strong>StoryVerse</strong> sẽ tiến hành bảo trì hệ thống theo lịch sau:</p>
<div style="background-color: #fffbeb; border-left: 4px solid #f59e0b; padding: 16px 20px; border-radius: 6px; margin: 18px 0;">
	<p style="margin: 0 0 6px 0;"><strong>Thời gian bắt đầu:</strong> HH:MM ngày DD/MM/YYYY</p>
	<p style="margin: 0 0 6px 0;"><strong>Thời gian dự kiến hoàn tất:</strong> HH:MM ngày DD/MM/YYYY</p>
	<p style="margin: 0;"><strong>Phạm vi ảnh hưởng:</strong> Tạm gián đoạn truy cập website và thanh toán trong thời gian bảo trì.</p>
</div>
<p>Toàn bộ dữ liệu tài khoản, tủ truyện, số dư Xu và đơn hàng của bạn đều được đảm bảo an toàn tuyệt đối. Rất mong bạn thông cảm cho sự bất tiện này!</p>
<p>Trân trọng,<br><strong>Đội ngũ StoryVerse</strong></p>`,
	},
];
