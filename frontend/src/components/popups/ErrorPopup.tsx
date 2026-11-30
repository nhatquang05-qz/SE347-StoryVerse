import React from 'react';
import { AlertCircle } from 'lucide-react';
import SystemPopupShell from './SystemPopupShell';

interface ErrorPopupProps {
	isOpen: boolean;
	onClose: () => void;
	title: string;
	message: string;
}

const ErrorPopup: React.FC<ErrorPopupProps> = ({ isOpen, onClose, title, message }) => {
	return (
		<SystemPopupShell
			isOpen={isOpen}
			onClose={onClose}
			tone="danger"
			icon={<AlertCircle size={22} />}
			title={title}
			actions={
				<button type="button" className="sp-btn sp-btn--primary" onClick={onClose}>
					Đã hiểu
				</button>
			}
		>
			<p>{message}</p>
		</SystemPopupShell>
	);
};

export default ErrorPopup;
