import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
	calculatePasswordStrength,
	getPasswordStrengthLabel,
	isTrustedPaymentUrl,
	isValidEmail,
	isValidOtp,
	isValidRegistrationPassword,
	isValidVietnamPhone,
	sanitizeVietnamPhoneInput,
	validateShippingInfo,
} from '../../src/utils/validationUtils.ts';

describe('validationUtils', () => {
	describe('isValidEmail', () => {
		it('accepts standard valid email addresses', () => {
			assert.equal(isValidEmail('reader@storyverse.vn'), true);
			assert.equal(isValidEmail('user.name+tag@sub.domain.com'), true);
		});

		it('rejects malformed or empty email addresses', () => {
			assert.equal(isValidEmail(''), false);
			assert.equal(isValidEmail('plainaddress'), false);
			assert.equal(isValidEmail('user@localhost'), false);
			assert.equal(isValidEmail('user@domain.c'), false);
			assert.equal(isValidEmail('user name@domain.com'), false);
		});
	});

	describe('password strength and registration policy', () => {
		it('scores password strength from 0 to 4 across length, case, and special/number criteria', () => {
			assert.equal(calculatePasswordStrength(''), 0);
			assert.equal(calculatePasswordStrength('abc'), 1);
			assert.equal(calculatePasswordStrength('abcdefgh'), 2);
			assert.equal(calculatePasswordStrength('Abcdefgh'), 3);
			assert.equal(calculatePasswordStrength('Abcdefg1'), 4);
			assert.equal(calculatePasswordStrength('Abcdefg!'), 4);
		});

		it('maps password strength scores to Vietnamese labels', () => {
			assert.equal(getPasswordStrengthLabel(0), '');
			assert.equal(getPasswordStrengthLabel(1), 'Yếu');
			assert.equal(getPasswordStrengthLabel(2), 'Yếu');
			assert.equal(getPasswordStrengthLabel(3), 'Trung bình');
			assert.equal(getPasswordStrengthLabel(4), 'Mạnh');
		});

		it('validates registration password requirements (8+ chars, upper and lower case)', () => {
			assert.equal(isValidRegistrationPassword('Abcdef12'), true);
			assert.equal(isValidRegistrationPassword('Abcdefgh'), true);
			assert.equal(isValidRegistrationPassword('Abcdef1'), false);
			assert.equal(isValidRegistrationPassword('abcdefgh'), false);
			assert.equal(isValidRegistrationPassword('ABCDEFGH'), false);
		});
	});

	describe('isValidOtp', () => {
		it('accepts 6-character OTP and rejects empty or wrong lengths', () => {
			assert.equal(isValidOtp('123456'), true);
			assert.equal(isValidOtp(''), false);
			assert.equal(isValidOtp('12345'), false);
			assert.equal(isValidOtp('1234567'), false);
		});
	});

	describe('Vietnamese phone and shipping validation', () => {
		it('validates 10-digit Vietnamese phone numbers starting with 0', () => {
			assert.equal(isValidVietnamPhone('0912345678'), true);
			assert.equal(isValidVietnamPhone('0399999999'), true);
			assert.equal(isValidVietnamPhone('1912345678'), false);
			assert.equal(isValidVietnamPhone('091234567'), false);
			assert.equal(isValidVietnamPhone('09123456789'), false);
			assert.equal(isValidVietnamPhone('091234567a'), false);
		});

		it('sanitizes phone input by stripping non-digits and clamping to 10 characters', () => {
			assert.equal(sanitizeVietnamPhoneInput('091-234 5678'), '0912345678');
			assert.equal(sanitizeVietnamPhoneInput('0912345678999'), '0912345678');
			assert.equal(sanitizeVietnamPhoneInput('abc+84!'), '84');
		});

		it('validates complete shipping info and reports missing or invalid fields', () => {
			assert.equal(
				validateShippingInfo({
					fullName: 'Nguyễn Văn A',
					phone: '0912345678',
					address: '123 Lê Lợi, Quận 1, TP.HCM',
				}),
				null,
			);

			assert.equal(
				validateShippingInfo({
					fullName: '   ',
					phone: '0912345678',
					address: '123 Lê Lợi',
				}),
				'Vui lòng nhập đầy đủ thông tin giao hàng',
			);

			assert.equal(
				validateShippingInfo({
					fullName: 'Nguyễn Văn A',
					phone: '09123',
					address: '123 Lê Lợi',
				}),
				'Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0.',
			);
		});
	});

	describe('isTrustedPaymentUrl (FE-SEC-003 regression)', () => {
		it('accepts HTTPS VNPay payment URLs', () => {
			assert.equal(
				isTrustedPaymentUrl('https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?vnp_Amount=10000'),
				true,
			);
			assert.equal(isTrustedPaymentUrl('https://vnpayment.vn/pay'), true);
		});

		it('rejects non-HTTPS, javascript:, and untrusted domains', () => {
			assert.equal(isTrustedPaymentUrl('http://sandbox.vnpayment.vn/pay'), false);
			assert.equal(isTrustedPaymentUrl('javascript:alert(1)'), false);
			assert.equal(isTrustedPaymentUrl('https://vnpayment.vn.evil.com/pay'), false);
			assert.equal(isTrustedPaymentUrl('https://evil-vnpayment.vn/pay'), false);
			assert.equal(isTrustedPaymentUrl(''), false);
			assert.equal(isTrustedPaymentUrl('not-a-url'), false);
		});
	});
});
