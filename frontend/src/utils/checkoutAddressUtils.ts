import type { Address, User } from '../types/userTypes';

export const NEW_ADDRESS_OPTION_ID = '__new__';

export interface CheckoutShippingState {
	fullName: string;
	phone: string;
	address: string;
}

export interface NewAddressDraft {
	specificAddress: string;
	ward: string;
	district: string;
	city: string;
}

export interface InitialCheckoutShippingResult {
	savedAddresses: Address[];
	defaultAddress: Address | null;
	selectedAddressId: string;
	shippingInfo: CheckoutShippingState;
}

export const formatSavedAddress = (address: Address): string => {
	return [address.specificAddress, address.ward, address.district, address.city]
		.map((part) => (typeof part === 'string' ? part.trim() : ''))
		.filter(Boolean)
		.join(', ');
};

export const validateNewAddressDraft = (draft: NewAddressDraft): string | null => {
	if (!draft.city.trim()) {
		return 'Vui lòng chọn Tỉnh/Thành phố.';
	}
	if (!draft.district.trim()) {
		return 'Vui lòng chọn Quận/Huyện.';
	}
	if (!draft.ward.trim()) {
		return 'Vui lòng chọn Phường/Xã.';
	}
	if (!draft.specificAddress.trim()) {
		return 'Vui lòng nhập số nhà, tên đường.';
	}
	return null;
};

export const buildStructuredAddress = (draft: NewAddressDraft): string => {
	if (validateNewAddressDraft(draft) !== null) {
		return '';
	}
	return [draft.specificAddress, draft.ward, draft.district, draft.city]
		.map((part) => part.trim())
		.join(', ');
};

export const getSortedSavedAddresses = (addresses?: Address[] | null): Address[] => {
	if (!Array.isArray(addresses) || addresses.length === 0) {
		return [];
	}

	return [...addresses].sort((a, b) =>
		Boolean(a.isDefault) === Boolean(b.isDefault) ? 0 : a.isDefault ? -1 : 1,
	);
};

export const getDefaultSavedAddress = (addresses?: Address[] | null): Address | null => {
	const sorted = getSortedSavedAddresses(addresses);
	return sorted.length > 0 ? sorted[0] : null;
};

export const normalizeCheckoutPhone = (rawPhone?: string | null): string => {
	if (!rawPhone || typeof rawPhone !== 'string') {
		return '';
	}

	const trimmed = rawPhone.trim();
	const digitsOnly = trimmed.replace(/[^0-9]/g, '');

	if (trimmed.startsWith('+84') && digitsOnly.startsWith('84') && digitsOnly.length >= 11) {
		return `0${digitsOnly.slice(2)}`.slice(0, 10);
	}

	return digitsOnly.slice(0, 10);
};

export const resolveAddressPhone = (
	address?: Address | null,
	userPhone?: string | null,
): string => {
	const addressPhone = normalizeCheckoutPhone(address?.phone);
	if (addressPhone) {
		return addressPhone;
	}
	return normalizeCheckoutPhone(userPhone);
};

export const resolveInitialCheckoutShipping = (
	user?: Pick<User, 'fullName' | 'phone' | 'addresses'> | null,
): InitialCheckoutShippingResult => {
	const savedAddresses = getSortedSavedAddresses(user?.addresses);
	const defaultAddress = savedAddresses[0] ?? null;

	return {
		savedAddresses,
		defaultAddress,
		selectedAddressId: defaultAddress ? defaultAddress.id : NEW_ADDRESS_OPTION_ID,
		shippingInfo: {
			fullName: user?.fullName?.trim() || '',
			phone: resolveAddressPhone(defaultAddress, user?.phone),
			address: defaultAddress ? formatSavedAddress(defaultAddress) : '',
		},
	};
};
