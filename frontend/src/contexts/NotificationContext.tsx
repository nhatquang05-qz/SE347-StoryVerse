import React, {
	createContext,
	useState,
	useContext,
	useEffect,
	type ReactNode,
	useCallback,
} from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

export interface Notification {
	id: number;
	type: 'SYSTEM' | 'ORDER' | 'COMIC' | 'COMMUNITY' | 'RECHARGE';
	title: string;
	message: string;
	isRead: number;
	createdAt: string;
	imageUrl?: string;
	referenceId?: number;
	referenceType?: string;
}

interface NotificationContextType {
	notifications: Notification[];
	unreadCount: number;
	loading: boolean;
	markAsRead: (id: number) => Promise<void>;
	markAllAsRead: () => Promise<void>;
	fetchNotifications: () => Promise<void>;
	showNotification: (
		message: string,
		type?: 'success' | 'error' | 'info' | 'warning',
		duration?: number,
	) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
const SOCKET_URL = API_URL.replace('/api', '');

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
	const { currentUser, token } = useAuth();
	const { showToast } = useToast();

	const [notifications, setNotifications] = useState<Notification[]>([]);
	const [unreadCount, setUnreadCount] = useState(0);
	const [loading, setLoading] = useState(false);

	const userId = currentUser?.id;

	const getToastType = (type: Notification['type']): 'success' | 'error' | 'info' | 'warning' => {
		switch (type) {
			case 'ORDER':
			case 'RECHARGE':
				return 'success';
			case 'SYSTEM':
				return 'warning';
			case 'COMMUNITY':
			case 'COMIC':
			default:
				return 'info';
		}
	};

	const showNotification = useCallback(
		(
			message: string,
			type: 'success' | 'error' | 'info' | 'warning' = 'info',
			duration = 3000,
		) => {
			showToast(message, type, duration);
		},
		[showToast],
	);

	const fetchNotifications = useCallback(async () => {
		if (!userId || !token) return;
		setLoading(true);
		try {
			const res = await fetch(`${API_URL}/notifications?limit=20`, {
				headers: { Authorization: `Bearer ${token}` },
			});
			if (res.ok) {
				const data = await res.json();
				setNotifications(data.notifications || []);
				setUnreadCount(data.unreadCount || 0);
			}
		} catch (err) {
			console.error('Lỗi tải thông báo:', err);
		} finally {
			setLoading(false);
		}
	}, [userId, token]);

	const markAsRead = async (id: number) => {
		if (!token) return;
		try {
			setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: 1 } : n)));
			setUnreadCount((prev) => Math.max(0, prev - 1));

			await fetch(`${API_URL}/notifications/${id}/read`, {
				method: 'PUT',
				headers: { Authorization: `Bearer ${token}` },
			});
		} catch (err) {
			console.error('Lỗi đánh dấu đã đọc:', err);
			fetchNotifications();
		}
	};

	const markAllAsRead = async () => {
		if (!token) return;
		try {
			setNotifications((prev) => prev.map((n) => ({ ...n, isRead: 1 })));
			setUnreadCount(0);

			await fetch(`${API_URL}/notifications/read-all`, {
				method: 'PUT',
				headers: { Authorization: `Bearer ${token}` },
			});
		} catch (err) {
			console.error('Lỗi đánh dấu tất cả:', err);
			fetchNotifications();
		}
	};

	useEffect(() => {
		if (userId && token) {
			fetchNotifications();

			const socket = io(SOCKET_URL, {
				autoConnect: false,
				transports: ['websocket', 'polling'],
				withCredentials: true,
				reconnection: true,
				reconnectionAttempts: 5,
				reconnectionDelay: 1000,
				query: {
					userId,
				},
			});

			socket.on('connect', () => {
				socket.emit('join_user_room', userId);
			});

			socket.on('connect_error', (err) => {
				console.error('❌ Socket Connection Error:', err.message);
			});

			socket.on('new_notification', (newNotif: Notification) => {
				setNotifications((prev) => [newNotif, ...prev]);
				setUnreadCount((prev) => prev + 1);

				const tempDiv = document.createElement('div');
				tempDiv.innerHTML = newNotif.message;
				const plainMessage = tempDiv.textContent || tempDiv.innerText || newNotif.message;

				const toastType = getToastType(newNotif.type);
				showToast(plainMessage, toastType, 5000);
			});

			// StrictMode replays setup/cleanup synchronously in development. Wait
			// one task before opening the transport so that replay can cancel it.
			const connectTimer = window.setTimeout(() => socket.connect(), 0);
			return () => {
				window.clearTimeout(connectTimer);
				socket.removeAllListeners();
				socket.disconnect();
			};
		}
	}, [userId, token, fetchNotifications, showToast]);

	return (
		<NotificationContext.Provider
			value={{
				notifications,
				unreadCount,
				loading,
				markAsRead,
				markAllAsRead,
				fetchNotifications,
				showNotification,
			}}
		>
			{children}
		</NotificationContext.Provider>
	);
};

export const useNotification = () => {
	const context = useContext(NotificationContext);
	if (context === undefined) {
		throw new Error('useNotification must be used within a NotificationProvider');
	}
	return context;
};
