import React, { type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
	getPostLoginRedirectPath,
	shouldRedirectAuthenticatedFromAuthPage,
} from '../../utils/authDecisionUtils';

interface GuestOnlyRouteProps {
	children: ReactNode;
}

interface AuthLocationState {
	from?: string;
}

const GuestOnlyRoute: React.FC<GuestOnlyRouteProps> = ({ children }) => {
	const { currentUser, isLoginSuccessPopupOpen } = useAuth();
	const location = useLocation();

	if (shouldRedirectAuthenticatedFromAuthPage(currentUser, isLoginSuccessPopupOpen)) {
		const state = location.state as AuthLocationState | null;
		const redirectPath = getPostLoginRedirectPath(currentUser, state?.from);
		return <Navigate to={redirectPath} replace />;
	}

	return <>{children}</>;
};

export default GuestOnlyRoute;
