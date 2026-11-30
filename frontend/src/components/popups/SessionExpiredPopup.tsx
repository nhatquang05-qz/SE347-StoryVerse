import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock } from 'lucide-react';
import SystemPopupShell from './SystemPopupShell';

interface SessionExpiredPopupProps {
	isOpen: boolean;
	onClose: () => void;
}

const SessionExpiredPopup: React.FC<SessionExpiredPopupProps> = ({ isOpen, onClose }) => {
	const navigate = useNavigate();

	const handleLoginRedirect = () => {
		onClose();
		navigate('/login');
	};

	return (
		<SystemPopupShell
			isOpen={isOpen}
			dismissible={false}
			tone="danger"
			icon={<Clock size={22} />}
			title="Phiên đăng nhập đã hết hạn"
			actions={
				<button
					type="button"
					className="sp-btn sp-btn--primary"
					onClick={handleLoginRedirect}
				>
					Đăng nhập lại
				</button>
			}
		>
			<p>Phiên làm việc của bạn đã kết thúc để đảm bảo an toàn tài khoản.</p>
			<p>Vui lòng đăng nhập lại để tiếp tục.</p>
		</SystemPopupShell>
	);
};

export default SessionExpiredPopup;
