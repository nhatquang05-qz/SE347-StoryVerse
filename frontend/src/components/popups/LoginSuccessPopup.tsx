import React, { useEffect, useRef } from 'react';
import { CheckCircle2 } from 'lucide-react';
import SystemPopupShell from './SystemPopupShell';

interface LoginSuccessPopupProps {
	isOpen: boolean;
	onClose: () => void;
	username: string;
}

const AUTO_CLOSE_MS = 3000;

const LoginSuccessPopup: React.FC<LoginSuccessPopupProps> = ({ isOpen, onClose, username }) => {
	const timerRef = useRef<number | null>(null);

	useEffect(() => {
		if (isOpen) {
			timerRef.current = window.setTimeout(() => {
				onClose();
			}, AUTO_CLOSE_MS);
		}
		return () => {
			if (timerRef.current) {
				clearTimeout(timerRef.current);
			}
		};
	}, [isOpen, onClose]);

	const handleImmediateClose = () => {
		if (timerRef.current) {
			clearTimeout(timerRef.current);
		}
		onClose();
	};

	return (
		<SystemPopupShell
			isOpen={isOpen}
			onClose={handleImmediateClose}
			tone="success"
			icon={<CheckCircle2 size={22} />}
			title="Đăng nhập thành công"
			autoCloseMs={AUTO_CLOSE_MS}
			actions={
				<button
					type="button"
					className="sp-btn sp-btn--primary"
					onClick={handleImmediateClose}
				>
					Tiếp tục
				</button>
			}
		>
			<p>
				Chào mừng trở lại, <strong>{username}</strong>.
			</p>
			<p>Đang chuyển hướng trong giây lát...</p>
		</SystemPopupShell>
	);
};

export default LoginSuccessPopup;
