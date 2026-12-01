import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { Address } from '../../src/types/userTypes.ts';
import {
	buildStructuredAddress,
	formatSavedAddress,
	getDefaultSavedAddress,
	getSortedSavedAddresses,
	NEW_ADDRESS_OPTION_ID,
	normalizeCheckoutPhone,
	resolveAddressPhone,
	resolveInitialCheckoutShipping,
	validateNewAddressDraft,
} from '../../src/utils/checkoutAddressUtils.ts';

const createAddress = (overrides: Partial<Address> = {}): Address => ({
	id: 'addr-1',
	specificAddress: '123 Đường Lê Lợi',
	ward: 'Phường Bến Nghé',
	district: 'Quận 1',
	city: 'TP. Hồ Chí Minh',
	isDefault: false,
	...overrides,
});

describe('checkoutAddressUtils', () => {
	describe('formatSavedAddress', () => {
		it('formats all address parts with comma separators', () => {
			const address = createAddress();
			assert.equal(
				formatSavedAddress(address),
				'123 Đường Lê Lợi, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
			);
		});

		it('trims whitespace and omits blank parts', () => {
			const address = createAddress({
				specificAddress: '  45 Nguyễn Huệ  ',
				ward: '   ',
				district: 'Quận 1',
				city: 'TP. Hồ Chí Minh',
			});
			assert.equal(formatSavedAddress(address), '45 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh');
		});
	});

	describe('getSortedSavedAddresses and getDefaultSavedAddress', () => {
		it('places default address first without mutating the original array', () => {
			const secondary = createAddress({ id: 'addr-secondary', isDefault: false });
			const primary = createAddress({
				id: 'addr-default',
				specificAddress: '99 Hai Bà Trưng',
				isDefault: true,
			});
			const input = [secondary, primary];

			const sorted = getSortedSavedAddresses(input);
			assert.deepEqual(
				sorted.map((a) => a.id),
				['addr-default', 'addr-secondary'],
			);
			assert.equal(input[0].id, 'addr-secondary');
			assert.equal(getDefaultSavedAddress(input)?.id, 'addr-default');
		});

		it('falls back to the first address when none is marked default', () => {
			const first = createAddress({ id: 'first', isDefault: false });
			const second = createAddress({ id: 'second', isDefault: false });
			assert.equal(getDefaultSavedAddress([first, second])?.id, 'first');
		});

		it('handles null, undefined, and empty lists safely', () => {
			assert.deepEqual(getSortedSavedAddresses(null), []);
			assert.deepEqual(getSortedSavedAddresses(undefined), []);
			assert.equal(getDefaultSavedAddress([]), null);
		});
	});

	describe('normalizeCheckoutPhone and resolveAddressPhone', () => {
		it('normalizes formatted Vietnamese numbers and +84 prefix', () => {
			assert.equal(normalizeCheckoutPhone('0912 345 678'), '0912345678');
			assert.equal(normalizeCheckoutPhone('091-234-5678'), '0912345678');
			assert.equal(normalizeCheckoutPhone('+84 912 345 678'), '0912345678');
			assert.equal(normalizeCheckoutPhone('0912345678999'), '0912345678');
			assert.equal(normalizeCheckoutPhone(null), '');
		});

		it('prefers address phone over user profile phone when available', () => {
			const addrWithPhone = createAddress({ phone: '0988 777 666' });
			assert.equal(resolveAddressPhone(addrWithPhone, '0912345678'), '0988777666');

			const addrWithoutPhone = createAddress({ phone: '' });
			assert.equal(resolveAddressPhone(addrWithoutPhone, '0912 345 678'), '0912345678');
		});
	});

	describe('resolveInitialCheckoutShipping', () => {
		it('selects the default address and auto-fills its phone even when not at index 0', () => {
			const other = createAddress({
				id: 'other',
				specificAddress: '10 Đường A',
				isDefault: false,
			});
			const defaultAddr = createAddress({
				id: 'default',
				specificAddress: '20 Đường B',
				isDefault: true,
			});

			const result = resolveInitialCheckoutShipping({
				fullName: 'Nguyễn Văn A',
				phone: '0901 234 567',
				addresses: [other, defaultAddr],
			});

			assert.equal(result.selectedAddressId, 'default');
			assert.equal(result.defaultAddress?.id, 'default');
			assert.equal(result.shippingInfo.fullName, 'Nguyễn Văn A');
			assert.equal(result.shippingInfo.phone, '0901234567');
			assert.equal(
				result.shippingInfo.address,
				'20 Đường B, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
			);
		});

		it('falls back to new address mode when user has no saved addresses', () => {
			const result = resolveInitialCheckoutShipping({
				fullName: 'Trần Thị B',
				phone: '+84 933 444 555',
				addresses: [],
			});

			assert.equal(result.selectedAddressId, NEW_ADDRESS_OPTION_ID);
			assert.equal(result.defaultAddress, null);
			assert.equal(result.shippingInfo.fullName, 'Trần Thị B');
			assert.equal(result.shippingInfo.phone, '0933444555');
			assert.equal(result.shippingInfo.address, '');
		});

		it('returns empty shipping info and new address mode when user is null', () => {
			const result = resolveInitialCheckoutShipping(null);
			assert.equal(result.selectedAddressId, NEW_ADDRESS_OPTION_ID);
			assert.deepEqual(result.shippingInfo, {
				fullName: '',
				phone: '',
				address: '',
			});
		});
	});

	describe('validateNewAddressDraft and buildStructuredAddress', () => {
		it('requires province, district, ward, and specific street address in order', () => {
			assert.equal(
				validateNewAddressDraft({
					city: '',
					district: '',
					ward: '',
					specificAddress: '',
				}),
				'Vui lòng chọn Tỉnh/Thành phố.',
			);
			assert.equal(
				validateNewAddressDraft({
					city: 'TP. Hồ Chí Minh',
					district: '   ',
					ward: '',
					specificAddress: '',
				}),
				'Vui lòng chọn Quận/Huyện.',
			);
			assert.equal(
				validateNewAddressDraft({
					city: 'TP. Hồ Chí Minh',
					district: 'Quận 1',
					ward: '',
					specificAddress: '',
				}),
				'Vui lòng chọn Phường/Xã.',
			);
			assert.equal(
				validateNewAddressDraft({
					city: 'TP. Hồ Chí Minh',
					district: 'Quận 1',
					ward: 'Phường Bến Nghé',
					specificAddress: '   ',
				}),
				'Vui lòng nhập số nhà, tên đường.',
			);
		});

		it('builds a formatted address only when all 4 parts are complete', () => {
			assert.equal(
				buildStructuredAddress({
					city: 'TP. Hồ Chí Minh',
					district: 'Quận 1',
					ward: '',
					specificAddress: '123 Lê Lợi',
				}),
				'',
			);
			assert.equal(
				buildStructuredAddress({
					city: ' TP. Hồ Chí Minh ',
					district: ' Quận 1 ',
					ward: ' Phường Bến Nghé ',
					specificAddress: ' 123 Lê Lợi ',
				}),
				'123 Lê Lợi, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
			);
		});
	});
});
