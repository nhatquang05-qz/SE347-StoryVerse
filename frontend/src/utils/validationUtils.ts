export const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z]).{8,}$/;
export const VIETNAM_PHONE_REGEX = /^0[0-9]{9}$/;

export interface ShippingInfoInput {
	fullName: string;
	phone: string;
	address: string;
}

export const isValidEmail = (email: string): boolean => EMAIL_REGEX.test(email);

export const calculatePasswordStrength = (pwd: string): number => {
	let score = 0;
	if (!pwd) return 0;
	if (pwd.length >= 8) score += 1;
	if (/[a-z]/.test(pwd)) score += 1;
	if (/[A-Z]/.test(pwd)) score += 1;
	if (/[0-9!@#$%^&*]/.test(pwd)) score += 1;
	return score;
};

export const getPasswordStrengthLabel = (score: number): string => {
	if (score === 0) return '';
	if (score < 3) return 'Yếu';
	if (score === 3) return 'Trung bình';
	return 'Mạnh';
};

export const isValidRegistrationPassword = (pwd: string): boolean => PASSWORD_REGEX.test(pwd);

export const isValidOtp = (otp: string): boolean => Boolean(otp && otp.length === 6);

export const isValidVietnamPhone = (phone: string): boolean => VIETNAM_PHONE_REGEX.test(phone);

export const sanitizeVietnamPhoneInput = (value: string): string =>
	value.replace(/[^0-9]/g, '').slice(0, 10);

export const validateShippingInfo = (shippingInfo: ShippingInfoInput): string | null => {
	if (!shippingInfo.fullName.trim() || !shippingInfo.address.trim() || !shippingInfo.phone) {
		return 'Vui lòng nhập đầy đủ thông tin giao hàng';
	}
	if (!isValidVietnamPhone(shippingInfo.phone)) {
		return 'Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0.';
	}
	return null;
};

const TRUSTED_PAYMENT_HOST_SUFFIXES = ['vnpayment.vn'];

export const isTrustedPaymentUrl = (rawUrl: string): boolean => {
	if (!rawUrl || typeof rawUrl !== 'string') return false;
	try {
		const parsed = new URL(rawUrl.trim());
		if (parsed.protocol !== 'https:') return false;
		const host = parsed.hostname.toLowerCase();
		return TRUSTED_PAYMENT_HOST_SUFFIXES.some(
			(suffix) => host === suffix || host.endsWith(`.${suffix}`),
		);
	} catch {
		return false;
	}
};
