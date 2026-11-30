import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import '../../assets/styles/SystemPopup.css';

export type PopupTone = 'success' | 'danger' | 'warning' | 'info' | 'custom';

interface SystemPopupShellProps {
	isOpen: boolean;
	onClose?: () => void;
	dismissible?: boolean;
	tone?: PopupTone;
	icon: React.ReactNode;
	iconStyle?: React.CSSProperties;
	title: string;
	children: React.ReactNode;
	actions: React.ReactNode;
	autoCloseMs?: number;
}

const MOTION_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const SystemPopupShell: React.FC<SystemPopupShellProps> = ({
	isOpen,
	onClose,
	dismissible = true,
	tone = 'info',
	icon,
	iconStyle,
	title,
	children,
	actions,
	autoCloseMs,
}) => {
	useEffect(() => {
		if (!isOpen || !dismissible || !onClose) return;
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				onClose();
			}
		};
		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [isOpen, dismissible, onClose]);

	const handleOverlayClick = () => {
		if (dismissible && onClose) {
			onClose();
		}
	};

	const badgeClass =
		tone === 'custom' ? 'sp-icon-badge' : `sp-icon-badge sp-icon-badge--${tone}`;

	return (
		<AnimatePresence>
			{isOpen && (
				<motion.div
					className="sp-overlay"
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0 }}
					transition={{ duration: 0.18 }}
					onClick={handleOverlayClick}
					role="dialog"
					aria-modal="true"
					aria-label={title}
				>
					<motion.div
						className="sp-dialog"
						initial={{ opacity: 0, scale: 0.96, y: 8 }}
						animate={{ opacity: 1, scale: 1, y: 0 }}
						exit={{ opacity: 0, scale: 0.96, y: 6 }}
						transition={{ duration: 0.22, ease: MOTION_EASE }}
						onClick={(event) => event.stopPropagation()}
					>
						{dismissible && onClose && (
							<button
								type="button"
								className="sp-close-btn"
								onClick={onClose}
								aria-label="Đóng thông báo"
							>
								<X size={16} />
							</button>
						)}

						<div className={badgeClass} style={iconStyle} aria-hidden="true">
							{icon}
						</div>

						<h2 className="sp-title">{title}</h2>
						<div className="sp-body">{children}</div>
						<div className="sp-actions">{actions}</div>

						{autoCloseMs && autoCloseMs > 0 && (
							<div className="sp-auto-bar" aria-hidden="true">
								<div
									className="sp-auto-bar-fill"
									style={{ animationDuration: `${autoCloseMs}ms` }}
								/>
							</div>
						)}
					</motion.div>
				</motion.div>
			)}
		</AnimatePresence>
	);
};

export default SystemPopupShell;
