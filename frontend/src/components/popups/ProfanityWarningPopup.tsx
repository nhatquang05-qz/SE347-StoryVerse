import React from 'react';
import { ShieldAlert } from 'lucide-react';
import SystemPopupShell from './SystemPopupShell';

interface ProfanityWarningPopupProps {
	isOpen: boolean;
	onClose: () => void;
}

const ProfanityWarningPopup: React.FC<ProfanityWarningPopupProps> = ({ isOpen, onClose }) => {
	return (
		<SystemPopupShell
			isOpen={isOpen}
			onClose={onClose}
			tone="warning"
			icon={<ShieldAlert size={22} />}
			title="Cảnh báo ngôn từ"
			actions={
				<button type="button" className="sp-btn sp-btn--primary" onClick={onClose}>
					Đã hiểu
				</button>
			}
		>
			<p>Tin nhắn của bạn chứa từ ngữ không phù hợp.</p>
			<p>Vui lòng sử dụng ngôn từ lịch sự khi trò chuyện.</p>
		</SystemPopupShell>
	);
};

export default ProfanityWarningPopup;
