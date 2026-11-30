import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import '../assets/styles/Toast.css';

type ToastType = 'success' | 'error' | 'info' | 'warning';

interface Toast {
	id: string;
	type: ToastType;
	title?: string;
	message: string;
	duration: number;
	isClosing?: boolean;
}

interface ToastContextType {
	showToast: (message: string, type?: ToastType, duration?: number) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
	const context = useContext(ToastContext);
	if (!context) {
		throw new Error('useToast must be used within a ToastProvider');
	}
	return context;
};

const ToastItem: React.FC<{
	toast: Toast;
	onClose: (id: string) => void;
}> = ({ toast, onClose }) => {
	const [isPaused, setIsPaused] = useState(false);

	useEffect(() => {
		if (isPaused) return;

		const timer = setTimeout(() => {
			onClose(toast.id);
		}, toast.duration);

		return () => clearTimeout(timer);
	}, [toast.id, toast.duration, isPaused, onClose]);

	const getIcon = () => {
		switch (toast.type) {
			case 'success':
				return <CheckCircle2 size={17} />;
			case 'error':
				return <XCircle size={17} />;
			case 'warning':
				return <AlertTriangle size={17} />;
			case 'info':
			default:
				return <Info size={17} />;
		}
	};

	const getTitle = () => {
		if (toast.title) return toast.title;
		switch (toast.type) {
			case 'success':
				return 'Thành công';
			case 'error':
				return 'Có lỗi xảy ra';
			case 'warning':
				return 'Lưu ý';
			case 'info':
			default:
				return 'Thông báo';
		}
	};

	return (
		<div
			className={`toast-item toast-${toast.type} ${toast.isClosing ? 'closing' : ''}`}
			onMouseEnter={() => setIsPaused(true)}
			onMouseLeave={() => setIsPaused(false)}
			role="status"
		>
			<div className="toast-icon" aria-hidden="true">
				{getIcon()}
			</div>
			<div className="toast-content">
				<div className="toast-title">{getTitle()}</div>
				<div className="toast-message">{toast.message}</div>
			</div>
			<button
				type="button"
				className="toast-close"
				onClick={() => onClose(toast.id)}
				aria-label="Đóng thông báo"
			>
				<X size={14} />
			</button>
			<div className="toast-progress" aria-hidden="true">
				<div
					className="toast-progress-bar"
					style={{
						animationName: 'countdown',
						animationDuration: `${toast.duration}ms`,
						animationTimingFunction: 'linear',
						animationPlayState: isPaused ? 'paused' : 'running',
					}}
				/>
			</div>
		</div>
	);
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
	const [toasts, setToasts] = useState<Toast[]>([]);
	const nextToastId = useRef(0);

	const removeToast = useCallback((id: string) => {
		setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, isClosing: true } : t)));
		setTimeout(() => {
			setToasts((prev) => prev.filter((toast) => toast.id !== id));
		}, 200);
	}, []);

	const showToast = useCallback((message: string, type: ToastType = 'info', duration = 3000) => {
		const id = `toast-${++nextToastId.current}`;
		setToasts((prev) => [...prev, { id, type, message, duration }]);
	}, []);

	return (
		<ToastContext.Provider value={{ showToast }}>
			{children}
			<div className="toast-container" aria-live="polite">
				{toasts.map((toast) => (
					<ToastItem key={toast.id} toast={toast} onClose={removeToast} />
				))}
			</div>
		</ToastContext.Provider>
	);
};
