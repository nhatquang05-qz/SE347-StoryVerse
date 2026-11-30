export type NotificationCategory = 'SYSTEM' | 'ORDER' | 'COMIC' | 'COMMUNITY' | 'RECHARGE';
export type ToastKind = 'success' | 'error' | 'info' | 'warning';

export const isAdminUser = (user: { role?: string } | null | undefined): boolean =>
	typeof user?.role === 'string' && user.role.trim().toLowerCase() === 'admin';

export const shouldRedirectAuthenticatedFromAuthPage = (
	currentUser: { role?: string } | null | undefined,
	isLoginSuccessPopupOpen: boolean,
): boolean => Boolean(currentUser) && !isLoginSuccessPopupOpen;

export const getPostLoginRedirectPath = (
	user: { role?: string } | null | undefined,
	fromPath?: string,
): string => {
	if (isAdminUser(user)) {
		return '/admin';
	}
	return fromPath === '/christmas-event' ? '/christmas-event' : '/';
};

export const getNotificationToastType = (type: NotificationCategory): ToastKind => {
	switch (type) {
		case 'ORDER':
		case 'RECHARGE':
			return 'success';
		case 'SYSTEM':
			return 'warning';
		case 'COMMUNITY':
		case 'COMIC':
		default:
			return 'info';
	}
};
