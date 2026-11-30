import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import SystemPopupShell from './SystemPopupShell';

interface RegisterSuccessPopupProps {
	isOpen: boolean;
	onClose: () => void;
}

const RegisterSuccessPopup: React.FC<RegisterSuccessPopupProps> = ({ isOpen, onClose }) => {
	return (
		<SystemPopupShell
			isOpen={isOpen}
			onClose={onClose}
			tone="success"
			icon={<CheckCircle2 size={22} />}
			title="Đăng ký thành công"
			actions={
				<Link to="/login" className="sp-btn sp-btn--primary" onClick={onClose}>
					Đến trang đăng nhập
				</Link>
			}
		>
			<p>Tài khoản của bạn đã được tạo thành công.</p>
			<p>Vui lòng đăng nhập để bắt đầu trải nghiệm.</p>
		</SystemPopupShell>
	);
};

export default RegisterSuccessPopup;
