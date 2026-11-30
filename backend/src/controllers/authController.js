const authService = require('../services/authService');
const userModel = require('../models/userModel');
const christmasService = require('../services/christmasService');
const nodemailer = require('nodemailer');
const { buildOtpEmail } = require('../utils/emailTemplates');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.MAIL_USER,       
    pass: process.env.MAIL_APP_PASSWORD
  }
});

const otpStore = new Map();

const sendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!email || !emailRegex.test(email)) {
      return res.status(400).json({ error: 'Định dạng email không hợp lệ.' });
    }

    const existingUser = await userModel.findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: 'Email này đã được đăng ký.' });
    }

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

    otpStore.set(email, {
      code: otpCode,
      expires: Date.now() + 5 * 60 * 1000
    });

    const otpEmail = buildOtpEmail({
      otpCode,
      purpose: 'register',
      email,
      expiresMinutes: 5,
    });

    const mailOptions = {
      from: `"StoryVerse Support" <${process.env.MAIL_USER || 'no-reply@storyverse.com'}>`,
      to: email,
      subject: otpEmail.subject,
      text: otpEmail.text,
      html: otpEmail.html,
    };

    await transporter.sendMail(mailOptions);
    res.status(200).json({ message: 'Mã OTP đã được gửi về email của bạn.' });

  } catch (error) {
    console.error('Send OTP error:', error);
    res.status(500).json({ error: 'Không thể gửi email. Vui lòng thử lại sau.' });
  }
};

const register = async (req, res) => {
  try {
    const { email, password, otp } = req.body;

    if (!email || !password || !otp) {
      return res.status(400).json({ error: 'Vui lòng nhập đầy đủ thông tin và mã OTP.' });
    }

    const storedOtpData = otpStore.get(email);

    if (!storedOtpData) {
      return res.status(400).json({ error: 'Mã OTP không tồn tại hoặc đã hết hạn. Vui lòng gửi lại.' });
    }

    if (storedOtpData.expires < Date.now()) {
      otpStore.delete(email);
      return res.status(400).json({ error: 'Mã OTP đã hết hạn. Vui lòng lấy mã mới.' });
    }

    if (storedOtpData.code !== otp) {
      return res.status(400).json({ error: 'Mã OTP không chính xác.' });
    }

    otpStore.delete(email);

    const result = await authService.registerService({ email, password });
    res.status(result.status).json({ message: result.message, userId: result.userId });
  } catch (error) {
    const status = error.status || 500;
    console.error('Register error:', error);
    res.status(status).json({ error: error.error || 'Failed to register user' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await authService.loginService({ email, password });

    if (result.status === 200 && result.user) {
        try {
            await christmasService.updateMissionProgress(result.user.id, 'LOGIN');
        } catch (e) {
            console.error("Lỗi cập nhật nhiệm vụ Minigame (Login):", e.message);
        }
    }

    res.status(result.status).json({ message: result.message, token: result.token, user: result.user });
  } catch (error) {
    const status = error.status || 500;
    console.error('Login error:', error);
    res.status(status).json({ error: error.error || 'Failed to log in' });
  }
};

const googleLogin = async (req, res) => {
  try {
    const { token } = req.body;
    const result = await authService.googleLoginService({ token });

    if (result.status === 200 && result.user) {
        try {
            await christmasService.updateMissionProgress(result.user.id, 'LOGIN');
        } catch (e) {
            console.error("Lỗi cập nhật nhiệm vụ Minigame (Google):", e.message);
        }
    }

    res.status(result.status).json({ message: result.message, token: result.token, user: result.user });
  } catch (error) {
    const status = error.status || 500;
    console.error('Google Login error:', error);
    res.status(status).json({ error: error.error || 'Failed to log in with Google' });
  }
};

const facebookLogin = async (req, res) => {
  try {
    const { accessToken } = req.body;
    const result = await authService.facebookLoginService({ accessToken });

    if (result.status === 200 && result.user) {
        try {
            await christmasService.updateMissionProgress(result.user.id, 'LOGIN');
        } catch (e) {
            console.error("Lỗi cập nhật nhiệm vụ Minigame (Facebook):", e.message);
        }
    }

    res.status(result.status).json({ message: result.message, token: result.token, user: result.user });
  } catch (error) {
    const status = error.status || 500;
    console.error('Facebook Login error:', error);
    res.status(status).json({ error: error.error || 'Failed to log in with Facebook' });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const result = await authService.forgotPasswordService({ email });
    res.status(result.status).json({ message: result.message });
  } catch (error) {
    const status = error.status || 500;
    console.error('Forgot Password error:', error);
    res.status(status).json({ error: error.error || 'Failed to process forgot password request' });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;
    const result = await authService.resetPasswordService({ token, password });
    res.status(result.status).json({ message: result.message });
  } catch (error) {
    const status = error.status || 500;
    console.error('Reset Password error:', error);
    res.status(status).json({ error: error.error || 'Failed to reset password' });
  }
};

const changePassword = async (req, res) => {
    const { userId } = req;
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
        return res.status(400).json({ error: 'Vui lòng nhập đầy đủ thông tin.' });
    }

    try {
        
        const isMatch = await authService.verifyOldPassword(userId, oldPassword);
        if (!isMatch) {
            return res.status(400).json({ error: 'Mật khẩu cũ không chính xác.' });
        }

        
        if (oldPassword === newPassword) {
            return res.status(400).json({ error: 'Mật khẩu mới không được trùng với mật khẩu cũ.' });
        }

        
        await authService.updatePasswordService(userId, newPassword);
        res.json({ message: 'Đổi mật khẩu thành công.' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Lỗi server.' });
    }
};

const sendOtpLoggedIn = async (req, res) => {
    const { userId } = req;
    try {
        
        const user = await userModel.findUserById(userId, false);
        if (!user) return res.status(404).json({ error: 'User not found' });        
        const otp = Math.floor(100000 + Math.random() * 900000).toString();               
        await authService.saveOtpService(userId, otp);        
        const otpEmail = buildOtpEmail({
            otpCode: otp,
            purpose: 'change-password',
            email: user.email,
            expiresMinutes: 5,
        });
        const mailOptions = {
            from: `"StoryVerse Support" <${process.env.MAIL_USER || 'no-reply@storyverse.com'}>`,
            to: user.email,
            subject: otpEmail.subject,
            text: otpEmail.text,
            html: otpEmail.html,
        };

        await transporter.sendMail(mailOptions);
        res.json({ message: 'Mã OTP đã được gửi đến email của bạn.' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Gửi OTP thất bại.' });    }
};

const resetPasswordWithOtp = async (req, res) => {
    const { userId } = req;
    const { otp, newPassword } = req.body;

    try {
        const isValid = await authService.verifyOtpService(userId, otp);
        if (!isValid) {
            return res.status(400).json({ error: 'Mã OTP không đúng hoặc đã hết hạn.' });
        }

        await authService.updatePasswordService(userId, newPassword);
        res.json({ message: 'Đổi mật khẩu thành công.' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Lỗi server.' });
    }
};

module.exports = { 
  register, 
  login, 
  googleLogin, 
  facebookLogin, 
  forgotPassword, 
  resetPassword, 
  sendOtp,
  changePassword,
  sendOtpLoggedIn,
  resetPasswordWithOtp
};