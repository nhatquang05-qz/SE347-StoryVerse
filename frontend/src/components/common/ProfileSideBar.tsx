import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Clock, Lock, LogOut, MapPin, User } from 'lucide-react';
import '../../assets/styles/ProfileSideBar.css';

interface SidebarProps {
	activeTab?: string;
	setActiveTab?: (tab: string) => void;
	onLogout: () => void;
}

const NAV_ITEMS = [
	{ key: 'info', label: 'Thông tin tài khoản', icon: User },
	{ key: 'addresses', label: 'Quản lý Địa chỉ', icon: MapPin },
	{ key: 'history', label: 'Lịch sử giao dịch', icon: Clock },
	{ key: 'my-library', label: 'Thư viện số', icon: BookOpen },
	{ key: 'password', label: 'Đổi mật khẩu', icon: Lock },
] as const;

const ProfileSideBar: React.FC<SidebarProps> = ({ activeTab, onLogout }) => {
	const navigate = useNavigate();

	const handleProfileTabClick = (tabName: string) => {
		navigate(`/profile?tab=${tabName}`);
	};

	return (
		<aside className="profile-sidebar" aria-label="Điều hướng tài khoản">
			<div className="sidebar-header">
				<span className="sidebar-header-title">Tài Khoản</span>
			</div>
			<nav className="sidebar-menu">
				{NAV_ITEMS.map(({ key, label, icon: Icon }) => (
					<button
						key={key}
						type="button"
						className={`sidebar-item ${activeTab === key ? 'active' : ''}`}
						onClick={() => handleProfileTabClick(key)}
					>
						<span className="sidebar-icon">
							<Icon size={18} />
						</span>
						<span className="sidebar-label">{label}</span>
					</button>
				))}

				<button type="button" className="sidebar-item logout" onClick={onLogout}>
					<span className="sidebar-icon">
						<LogOut size={18} />
					</span>
					<span className="sidebar-label">Đăng xuất</span>
				</button>
			</nav>
		</aside>
	);
};

export default ProfileSideBar;
