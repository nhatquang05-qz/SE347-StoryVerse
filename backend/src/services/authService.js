const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto'); 
const nodemailer = require('nodemailer');
const { OAuth2Client } = require('google-auth-library'); 
const axios = require('axios'); 
const userModel = require('../models/userModel'); 

const { getConnection } = require('../db/connection'); 

const { 
  JWT_SECRET, 
  GOOGLE_CLIENT_ID,
  MAIL_USER,
  MAIL_APP_PASSWORD,
  FRONTEND_URL
} = require('../config/appConfig'); 
const ensureUserDataTypes = require('../utils/ensureUserDataTypes');
const {
  buildPasswordResetEmail,
  buildPasswordChangedEmail,
} = require('../utils/emailTemplates');

const client = new OAuth2Client(GOOGLE_CLIENT_ID); 
const emailTransporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: MAIL_USER,
    pass: MAIL_APP_PASSWORD,
  },
});



const registerService = async ({ email, password }) => {
  if (!email || !password) throw { status: 400, error: 'Email and password are required' };
  if (password.length < 6) throw { status: 400, error: 'Password must be at least 6 characters long' };

  const existingUser = await userModel.findUserByEmail(email);
  if (existingUser) throw { status: 409, error: 'Email already in use' };

  const hashedPassword = await bcrypt.hash(password, 10);
  const defaultFullName = email.split('@')[0] || 'New User';
  const mockDefaultAddress = JSON.stringify([{ id: `default-${Date.now()}`, street: '123 Đường Mặc định', ward: 'Phường Mặc định', district: 'Quận Mặc định', city: 'TP Mặc định', isDefault: true }]);

  const userId = await userModel.createNewUser(email, hashedPassword, defaultFullName, mockDefaultAddress);
  
  return { message: 'User registered successfully', userId: userId, status: 201 };
};

const loginService = async ({ email, password }) => {
  if (!email || !password) throw { status: 400, error: 'Email and password are required' };

  const user = await userModel.findUserByEmail(email);
  if (!user) throw { status: 401, error: 'Invalid email or password' };

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) throw { status: 401, error: 'Invalid email or password' };
  if (Number(user.isBanned) === 1) throw { status: 403, error: 'Tài khoản đã bị khóa.' };

  const { password: userPassword, resetPasswordToken, resetPasswordExpires, otpCode, otpExpires, ...userWithoutPassword } = user;
  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '1h' });

  const userData = ensureUserDataTypes(userWithoutPassword);
  return { message: 'Login successful', token, user: userData, status: 200 };
};

const googleLoginService = async ({ token }) => {
  if (!token) throw { status: 400, error: 'Google token is required' };

  const ticket = await client.verifyIdToken({
    idToken: token,
    audience: GOOGLE_CLIENT_ID,
  });

  const payload = ticket.getPayload();
  const { email, name, picture } = payload;

  if (!email) throw { status: 400, error: 'Failed to get email from Google' };

  let user;
  let message = 'Login successful';
  let statusCode = 200;

  const existingUser = await userModel.findUserByEmail(email);

  if (existingUser) {
    user = existingUser;
  } else {
    const generatedPassword = crypto.randomBytes(16).toString('hex');
    const hashedPassword = await bcrypt.hash(generatedPassword, 10);      
    const defaultFullName = name || email.split('@')[0] || 'New User';
    const mockDefaultAddress = JSON.stringify([{ id: `default-${Date.now()}`, street: '123 Đường Mặc định', ward: 'Phường Mặc định', district: 'Quận Mặc định', city: 'TP Mặc định', isDefault: true }]);
    const avatarUrl = picture || null; 
    
    const userId = await userModel.createNewUser(email, hashedPassword, defaultFullName, mockDefaultAddress, avatarUrl);
    
    user = await userModel.findUserById(userId);
    if (!user) throw { status: 500, error: 'Failed to retrieve new user data' };

    message = 'User registered and logged in successfully';
    statusCode = 201;
  }

  if (Number(user.isBanned) === 1) throw { status: 403, error: 'Tài khoản đã bị khóa.' };
  const { password: userPassword, ...userWithoutPassword } = user;
  const jwtToken = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '1h' });

  const userData = ensureUserDataTypes(userWithoutPassword);
  return { message: message, token: jwtToken, user: userData, status: statusCode };
};

const facebookLoginService = async ({ accessToken }) => {
  if (!accessToken) throw { status: 400, error: 'Facebook access token is required' };

  const { data } = await axios.get(`https://graph.facebook.com/me?fields=id,name,email,picture&access_token=${accessToken}`);
  const { email, name, picture } = data;
 
  if (!email) {
      throw { 
          status: 400, 
          error: 'Tài khoản Facebook này không có email hoặc bạn chưa cấp quyền truy cập email.' 
      };
  }

  let user;
  let message = 'Login successful';
  let statusCode = 200;

  const existingUser = await userModel.findUserByEmail(email);

  if (existingUser) {
    user = existingUser;
  } else {
    const generatedPassword = crypto.randomBytes(16).toString('hex');
    const hashedPassword = await bcrypt.hash(generatedPassword, 10);      
    const defaultFullName = name || email.split('@')[0] || 'New User';
    const mockDefaultAddress = JSON.stringify([{ id: `default-${Date.now()}`, street: '123 Đường Mặc định', ward: 'Phường Mặc định', district: 'Quận Mặc định', city: 'TP Mặc định', isDefault: true }]);
    const avatarUrl = picture?.data?.url || null; 
    
    const userId = await userModel.createNewUser(email, hashedPassword, defaultFullName, mockDefaultAddress, avatarUrl);
    
    user = await userModel.findUserById(userId);
    if (!user) throw { status: 500, error: 'Failed to retrieve new user data' };

    message = 'User registered and logged in successfully via Facebook';
    statusCode = 201;
  }

  if (Number(user.isBanned) === 1) throw { status: 403, error: 'Tài khoản đã bị khóa.' };
  const { password: userPassword, ...userWithoutPassword } = user;
  const jwtToken = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '1h' });

  const userData = ensureUserDataTypes(userWithoutPassword);
  return { message: message, token: jwtToken, user: userData, status: statusCode };
};

const forgotPasswordService = async ({ email }) => {
  if (!email) throw { status: 400, error: 'Email is required' };

  const user = await userModel.findUserByEmail(email);

  if (user) {
    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 3600000); 

    await userModel.updateResetToken(user.id, token, expires);

    const resetUrl = `${FRONTEND_URL}/reset-password/${token}`;
    const resetEmail = buildPasswordResetEmail({
      resetUrl,
      email: user.email,
      expiresMinutes: 60,
    });
    const mailOptions = {
      from: `"StoryVerse" <${MAIL_USER || 'no-reply@storyverse.com'}>`,
      to: user.email,
      subject: resetEmail.subject,
      text: resetEmail.text,
      html: resetEmail.html,
    };

    await emailTransporter.sendMail(mailOptions);
  }
  
  return { message: 'Nếu email của bạn đã đăng ký, bạn sẽ nhận được một liên kết đặt lại mật khẩu.', status: 200 };
};

const resetPasswordService = async ({ token, password }) => {
  if (!password || password.length < 6) {
    throw { status: 400, error: 'Password must be at least 6 characters long' };
  }

  const user = await userModel.findUserByResetToken(token);

  if (!user) {
    throw { status: 400, error: 'Password reset token is invalid or has expired' };
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await userModel.resetPasswordRaw(user.id, hashedPassword);

  const changedEmail = buildPasswordChangedEmail({
    email: user.email,
    loginUrl: `${FRONTEND_URL}/login`,
  });
  const mailOptions = {
    from: `"StoryVerse" <${MAIL_USER || 'no-reply@storyverse.com'}>`,
    to: user.email,
    subject: changedEmail.subject,
    text: changedEmail.text,
    html: changedEmail.html,
  };

  await emailTransporter.sendMail(mailOptions);

  return { message: 'Password has been reset successfully', status: 200 };
};



const verifyOldPassword = async (userId, oldPassword) => {
    const connection = getConnection(); 
    const [rows] = await connection.execute('SELECT password FROM users WHERE id = ?', [userId]);
    if (rows.length === 0) return false;
    
    return await bcrypt.compare(oldPassword, rows[0].password);
};

const updatePasswordService = async (userId, newPassword) => {
    const connection = getConnection();
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);
    
    
    await connection.execute(
        'UPDATE users SET password = ?, otpCode = NULL, otpExpires = NULL WHERE id = ?', 
        [hashedPassword, userId]
    );
};

const saveOtpService = async (userId, otp) => {
    const connection = getConnection();
    const expires = new Date(Date.now() + 5 * 60 * 1000); 
    
    await connection.execute(
        'UPDATE users SET otpCode = ?, otpExpires = ? WHERE id = ?',
        [otp, expires, userId]
    );
};

const verifyOtpService = async (userId, otp) => {
    const connection = getConnection();
    const [rows] = await connection.execute(
        'SELECT otpCode, otpExpires FROM users WHERE id = ?', 
        [userId]
    );
    
    if (rows.length === 0) return false;
    const user = rows[0];
    
    if (!user.otpCode || user.otpCode !== otp) return false;
    
    if (new Date() > new Date(user.otpExpires)) return false;
    
    return true;
};

module.exports = { 
    registerService, 
    loginService, 
    googleLoginService, 
    facebookLoginService, 
    forgotPasswordService, 
    resetPasswordService,
    
    verifyOldPassword,
    updatePasswordService,
    saveOtpService,
    verifyOtpService
};
