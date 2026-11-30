import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import SystemPopupShell from './SystemPopupShell';

interface LoginRequiredPopupProps {
	isOpen: boolean;
	onClose: () => void;
}

const LoginRequiredPopup: React.FC<LoginRequiredPopupProps> = ({ isOpen, onClose }) => {
	const navigate = useNavigate();

	const handleLoginClick = () => {
		onClose();
		navigate('/login');
	};

	return (
		<SystemPopupShell
			isOpen={isOpen}
			onClose={onClose}
			tone="info"
			icon={<LogIn size={22} />}
			title="Yêu cầu đăng nhập"
			actions={
				<>
					<button type="button" className="sp-btn sp-btn--secondary" onClick={onClose}>
						Để sau
					</button>
					<button
						type="button"
						className="sp-btn sp-btn--primary"
						onClick={handleLoginClick}
					>
						Đăng nhập
					</button>
				</>
			}
		>
			<p>Bạn cần đăng nhập để sử dụng tính năng này.</p>
		</SystemPopupShell>
	);
};

export default LoginRequiredPopup;
