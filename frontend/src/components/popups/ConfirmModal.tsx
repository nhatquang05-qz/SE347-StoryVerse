import React from 'react';
import { AlertTriangle, HelpCircle } from 'lucide-react';
import SystemPopupShell from './SystemPopupShell';

interface ConfirmModalProps {
	isOpen: boolean;
	title: string;
	message: string;
	confirmText?: string;
	cancelText?: string;
	onConfirm: () => void;
	onClose: () => void;
	isDestructive?: boolean;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({
	isOpen,
	title,
	message,
	confirmText = 'Xác nhận',
	cancelText = 'Hủy bỏ',
	onConfirm,
	onClose,
	isDestructive = false,
}) => {
	return (
		<SystemPopupShell
			isOpen={isOpen}
			onClose={onClose}
			tone={isDestructive ? 'danger' : 'info'}
			icon={isDestructive ? <AlertTriangle size={22} /> : <HelpCircle size={22} />}
			title={title}
			actions={
				<>
					<button type="button" className="sp-btn sp-btn--secondary" onClick={onClose}>
						{cancelText}
					</button>
					<button
						type="button"
						className={`sp-btn ${isDestructive ? 'sp-btn--danger' : 'sp-btn--primary'}`}
						onClick={() => {
							onConfirm();
							onClose();
						}}
					>
						{confirmText}
					</button>
				</>
			}
		>
			<p>{message}</p>
		</SystemPopupShell>
	);
};

export default ConfirmModal;
