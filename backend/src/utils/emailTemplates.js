const STORYVERSE_LOGO_URL =
	'https://res.cloudinary.com/dyefom7du/image/upload/v1764951838/ld6yhb7jry6tcptfxmw5.png';

const escapeHtml = (value = '') =>
	String(value)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');

const formatVietnamTimestamp = (date = new Date()) => {
	try {
		return new Intl.DateTimeFormat('vi-VN', {
			timeZone: 'Asia/Ho_Chi_Minh',
			hour: '2-digit',
			minute: '2-digit',
			day: '2-digit',
			month: '2-digit',
			year: 'numeric',
		}).format(date);
	} catch {
		return date.toISOString();
	}
};

const renderBaseLayout = ({ title, preheader, badgeText, badgeBg, badgeColor, bodyHtml }) => {
	const year = new Date().getFullYear();
	const timestamp = formatVietnamTimestamp();

	return `<!DOCTYPE html>
<html lang="vi">
<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<meta name="x-apple-disable-message-reformatting">
	<title>${escapeHtml(title)}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; color: #0f172a; -webkit-font-smoothing: antialiased;">
	<div style="display: none; max-height: 0; overflow: hidden; opacity: 0; mso-hide: all;">
		${escapeHtml(preheader)}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;
	</div>

	<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f1f5f9; padding: 32px 12px;">
		<tr>
			<td align="center">
				<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 580px; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);">
					<tr>
						<td style="background-color: #0f172a; padding: 26px 24px; text-align: center; border-bottom: 4px solid #4f46e5;">
							<img src="${STORYVERSE_LOGO_URL}" alt="StoryVerse" style="max-height: 44px; width: auto; display: inline-block; border: 0;">
						</td>
					</tr>

					<tr>
						<td style="padding: 32px 28px 28px 28px;">
							<div style="text-align: center; margin-bottom: 18px;">
								<span style="display: inline-block; padding: 5px 12px; border-radius: 999px; background-color: ${badgeBg}; color: ${badgeColor}; font-size: 11px; font-weight: 700; letter-spacing: 0.8px; text-transform: uppercase;">
									${escapeHtml(badgeText)}
								</span>
							</div>

							${bodyHtml}
						</td>
					</tr>

					<tr>
						<td style="background-color: #f8fafc; padding: 20px 28px; border-top: 1px solid #e2e8f0; text-align: center;">
							<p style="margin: 0 0 6px 0; font-size: 12px; color: #64748b;">
								Thời gian gửi: ${escapeHtml(timestamp)} (GMT+7)
							</p>
							<p style="margin: 0 0 6px 0; font-size: 12px; color: #94a3b8;">
								Đây là email tự động từ hệ thống <strong>StoryVerse</strong>. Vui lòng không trả lời email này.
							</p>
							<p style="margin: 0; font-size: 12px; color: #94a3b8;">
								Cần hỗ trợ? Liên hệ <a href="mailto:support@storyverse.com" style="color: #4f46e5; text-decoration: none; font-weight: 600;">support@storyverse.com</a> &bull; &copy; ${year} StoryVerse
							</p>
						</td>
					</tr>
				</table>
			</td>
		</tr>
	</table>
</body>
</html>`;
};

const buildOtpEmail = ({ otpCode, purpose = 'register', email = '', expiresMinutes = 5 }) => {
	const safeOtp = escapeHtml(otpCode);
	const safeEmail = escapeHtml(email);

	const isPasswordChange = purpose === 'change-password';
	const subject = isPasswordChange
		? `[StoryVerse] ${otpCode} là mã xác thực đổi mật khẩu của bạn`
		: `[StoryVerse] ${otpCode} là mã xác thực đăng ký tài khoản`;

	const heading = isPasswordChange ? 'Xác thực đổi mật khẩu' : 'Xác thực đăng ký tài khoản';
	const badgeText = isPasswordChange ? 'BẢO MẬT TÀI KHOẢN' : 'XÁC THỰC TÀI KHOẢN';
	const introText = isPasswordChange
		? 'Chúng tôi vừa nhận được yêu cầu đổi mật khẩu cho tài khoản StoryVerse của bạn. Hãy sử dụng mã OTP bên dưới để xác nhận:'
		: 'Chào mừng bạn đến với vũ trụ truyện tranh StoryVerse! Hãy nhập mã OTP bên dưới để hoàn tất đăng ký tài khoản:';

	const preheader = `Mã OTP StoryVerse của bạn là ${otpCode}. Hiệu lực trong ${expiresMinutes} phút.`;

	const accountRow = safeEmail
		? `<p style="margin: 0 0 20px 0; text-align: center; font-size: 13px; color: #64748b;">
				Tài khoản áp dụng: <strong style="color: #0f172a;">${safeEmail}</strong>
			</p>`
		: '';

	const bodyHtml = `
		<h1 style="margin: 0 0 12px 0; font-size: 22px; font-weight: 700; color: #0f172a; text-align: center; line-height: 1.3;">
			${heading}
		</h1>
		<p style="margin: 0 0 16px 0; font-size: 15px; line-height: 1.6; color: #475569; text-align: center;">
			${introText}
		</p>
		${accountRow}

		<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 22px 0;">
			<tr>
				<td align="center" style="background-color: #f8fafc; border: 1.5px dashed #818cf8; border-radius: 14px; padding: 24px 16px;">
					<div style="font-size: 11px; font-weight: 700; letter-spacing: 1.2px; color: #6366f1; text-transform: uppercase; margin-bottom: 12px;">
						Mã xác thực một lần (OTP)
					</div>
					<div style="display: inline-block; background-color: #ffffff; border: 1px solid #c7d2fe; border-radius: 10px; padding: 14px 28px; box-shadow: 0 2px 8px rgba(79, 70, 229, 0.08);">
						<code style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Courier New', monospace; font-size: 36px; font-weight: 800; letter-spacing: 10px; padding-left: 10px; color: #312e81; user-select: all; -webkit-user-select: all; -moz-user-select: all; cursor: pointer; display: inline-block;">${safeOtp}</code>
					</div>
					<div style="margin-top: 14px; font-size: 12.5px; color: #475569;">
						Nhấp trực tiếp vào mã để chọn nhanh &amp; sao chép (Ctrl+C / Chạm giữ)
					</div>
					<div style="margin-top: 10px;">
						<span style="display: inline-block; padding: 4px 10px; border-radius: 999px; background-color: #eef2ff; color: #4338ca; font-size: 12px; font-weight: 600;">
							Hết hạn sau ${expiresMinutes} phút
						</span>
					</div>
				</td>
			</tr>
		</table>

		<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top: 20px;">
			<tr>
				<td style="background-color: #fff7ed; border-left: 4px solid #f59e0b; border-radius: 6px; padding: 14px 16px;">
					<p style="margin: 0; font-size: 13px; line-height: 1.55; color: #9a3412;">
						<strong>Lưu ý bảo mật:</strong> Tuyệt đối không chia sẻ mã OTP này cho bất kỳ ai (kể cả nhân viên StoryVerse). Nếu bạn không thực hiện yêu cầu này, hãy bỏ qua email và kiểm tra lại mật khẩu tài khoản.
					</p>
				</td>
			</tr>
		</table>
	`;

	const html = renderBaseLayout({
		title: subject,
		preheader,
		badgeText,
		badgeBg: '#eef2ff',
		badgeColor: '#4338ca',
		bodyHtml,
	});

	const text = [
		`StoryVerse - ${heading}`,
		'',
		`Mã xác thực OTP của bạn là: ${otpCode}`,
		`Mã có hiệu lực trong ${expiresMinutes} phút.`,
		'',
		'Tuyệt đối không chia sẻ mã này cho bất kỳ ai.',
		'Nếu bạn không yêu cầu mã này, vui lòng bỏ qua email.',
	].join('\n');

	return { subject, text, html };
};

const buildPasswordResetEmail = ({ resetUrl, email = '', expiresMinutes = 60 }) => {
	const safeUrl = escapeHtml(resetUrl);
	const safeEmail = escapeHtml(email);
	const subject = '[StoryVerse] Yêu cầu đặt lại mật khẩu tài khoản';
	const preheader = `Nhấn vào nút bên trong email để đặt lại mật khẩu StoryVerse (hiệu lực ${expiresMinutes} phút).`;

	const bodyHtml = `
		<h1 style="margin: 0 0 12px 0; font-size: 22px; font-weight: 700; color: #0f172a; text-align: center; line-height: 1.3;">
			Đặt lại mật khẩu tài khoản
		</h1>
		<p style="margin: 0 0 16px 0; font-size: 15px; line-height: 1.6; color: #475569; text-align: center;">
			Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản <strong>${safeEmail}</strong>. Nhấn nút bên dưới để tạo mật khẩu mới:
		</p>

		<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 24px 0;">
			<tr>
				<td align="center">
					<a href="${safeUrl}" target="_blank" rel="noopener noreferrer" style="display: inline-block; padding: 14px 32px; background-color: #4f46e5; color: #ffffff; font-size: 15px; font-weight: 700; text-decoration: none; border-radius: 10px; box-shadow: 0 4px 12px rgba(79, 70, 229, 0.28);">
						Đặt lại mật khẩu ngay
					</a>
				</td>
			</tr>
		</table>

		<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 20px 0;">
			<tr>
				<td style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px 16px;">
					<p style="margin: 0 0 6px 0; font-size: 12.5px; font-weight: 600; color: #475569;">
						Nếu nút không hoạt động, nhấp vào liên kết dưới đây để sao chép và dán vào trình duyệt:
					</p>
					<div style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 12px; color: #4f46e5; word-break: break-all; user-select: all; -webkit-user-select: all; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 6px; padding: 10px;">
						${safeUrl}
					</div>
				</td>
			</tr>
		</table>

		<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top: 16px;">
			<tr>
				<td style="background-color: #fff7ed; border-left: 4px solid #f59e0b; border-radius: 6px; padding: 14px 16px;">
					<p style="margin: 0; font-size: 13px; line-height: 1.55; color: #9a3412;">
						<strong>Lưu ý:</strong> Liên kết này sẽ hết hạn sau <strong>${expiresMinutes} phút</strong>. Nếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua email này — mật khẩu của bạn vẫn an toàn.
					</p>
				</td>
			</tr>
		</table>
	`;

	const html = renderBaseLayout({
		title: subject,
		preheader,
		badgeText: 'KHÔI PHỤC MẬT KHẨU',
		badgeBg: '#eef2ff',
		badgeColor: '#4338ca',
		bodyHtml,
	});

	const text = [
		'StoryVerse - Yêu cầu đặt lại mật khẩu',
		'',
		`Truy cập liên kết sau để đặt lại mật khẩu (hiệu lực ${expiresMinutes} phút):`,
		resetUrl,
		'',
		'Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.',
	].join('\n');

	return { subject, text, html };
};

const buildPasswordChangedEmail = ({ email = '', loginUrl = '' }) => {
	const safeEmail = escapeHtml(email);
	const safeLoginUrl = escapeHtml(loginUrl);
	const subject = '[StoryVerse] Mật khẩu tài khoản của bạn đã được thay đổi';
	const preheader = `Mật khẩu cho tài khoản ${email} vừa được cập nhật thành công.`;

	const actionHtml = safeLoginUrl
		? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 22px 0 8px 0;">
				<tr>
					<td align="center">
						<a href="${safeLoginUrl}" target="_blank" rel="noopener noreferrer" style="display: inline-block; padding: 12px 26px; background-color: #0f172a; color: #ffffff; font-size: 14px; font-weight: 700; text-decoration: none; border-radius: 8px;">
							Đăng nhập StoryVerse
						</a>
					</td>
				</tr>
			</table>`
		: '';

	const bodyHtml = `
		<h1 style="margin: 0 0 12px 0; font-size: 22px; font-weight: 700; color: #0f172a; text-align: center; line-height: 1.3;">
			Mật khẩu đã được cập nhật
		</h1>
		<p style="margin: 0 0 18px 0; font-size: 15px; line-height: 1.6; color: #475569; text-align: center;">
			Mật khẩu đăng nhập cho tài khoản <strong>${safeEmail}</strong> trên <strong>StoryVerse</strong> vừa được thay đổi thành công.
		</p>
		${actionHtml}
		<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top: 20px;">
			<tr>
				<td style="background-color: #fef2f2; border-left: 4px solid #ef4444; border-radius: 6px; padding: 14px 16px;">
					<p style="margin: 0; font-size: 13px; line-height: 1.55; color: #991b1b;">
						<strong>Không phải bạn thực hiện?</strong> Vui lòng sử dụng chức năng Quên mật khẩu ngay lập tức hoặc liên hệ <a href="mailto:support@storyverse.com" style="color: #991b1b; font-weight: 700;">support@storyverse.com</a> để bảo vệ tài khoản.
					</p>
				</td>
			</tr>
		</table>
	`;

	const html = renderBaseLayout({
		title: subject,
		preheader,
		badgeText: 'THÔNG BÁO BẢO MẬT',
		badgeBg: '#dcfce7',
		badgeColor: '#15803d',
		bodyHtml,
	});

	const text = [
		'StoryVerse - Mật khẩu đã được thay đổi',
		'',
		`Mật khẩu tài khoản ${email} vừa được thay đổi thành công.`,
		'Nếu bạn không thực hiện thao tác này, hãy liên hệ support@storyverse.com ngay lập tức.',
	].join('\n');

	return { subject, text, html };
};

module.exports = {
	buildOtpEmail,
	buildPasswordResetEmail,
	buildPasswordChangedEmail,
};
