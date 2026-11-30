require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key'; 
const PORT = process.env.PORT || 3000;
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;

const EMAIL_HOST = process.env.EMAIL_HOST;
const EMAIL_PORT = process.env.EMAIL_PORT;
const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_PASS = process.env.EMAIL_PASS;
const FRONTEND_URL = process.env.FRONTEND_URL || 'https://localhost:5173';

const VNP_TMN_CODE = process.env.VNP_TMN_CODE || '5YNC6H62'; 
const VNP_HASH_SECRET = process.env.VNP_HASH_SECRET || 'LKPIAK4YJBNCR7YPUNE44B4H4VXXYU5N'; 
const VNP_URL = 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html';
const VNP_RETURN_URL = `${FRONTEND_URL}/payment-return`;

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';

module.exports = {
	JWT_SECRET,
	PORT,
	GOOGLE_CLIENT_ID,
	EMAIL_HOST,
	EMAIL_PORT,
	EMAIL_USER,
	EMAIL_PASS,
	FRONTEND_URL,
	VNP_TMN_CODE,
	VNP_HASH_SECRET,
	VNP_URL,
	VNP_RETURN_URL,
	GROQ_API_KEY,
	GROQ_MODEL,
};