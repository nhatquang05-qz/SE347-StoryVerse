import React, { useState, useEffect } from 'react';
import {
	FiBarChart2,
	FiBookOpen,
	FiClipboard,
	FiUsers,
	FiShield,
	FiGift,
	FiChevronRight,
	FiLifeBuoy,
	FiPackage,
} from 'react-icons/fi';
import { type AdminView } from '../../pages/AdminPage';
import { type AdminNotificationCounts } from '../../types/adminNotificationTypes';
import {
	formatBadgeCount,
	getSidebarGroupCount,
	getSidebarViewCount,
} from '../../utils/adminNotificationUtils';
import '../../assets/styles/AdminSidebar.css';

interface AdminSidebarProps {
	activeView: AdminView;
	onNavigate: (view: AdminView) => void;
	notificationCounts?: Partial<AdminNotificationCounts>;
}

interface AdminMenuItem {
	id: string;
	label: string;
	icon: React.ElementType;
	view?: AdminView;
	children?: { id: string; label: string; view: AdminView }[];
}

const MENU_ITEMS: AdminMenuItem[] = [
	{
		id: 'dashboard',
		label: 'Tổng quan',
		icon: FiBarChart2,
		view: 'dashboard',
	},
	{
		id: 'inventory',
		label: 'Kho hàng',
		icon: FiPackage,
		view: 'inventory',
	},
	{
		id: 'comics',
		label: 'Quản lí truyện',
		icon: FiBookOpen,
		children: [
			{ id: 'digital', label: 'Truyện online', view: 'digital' },
			{ id: 'physical', label: 'Truyện giấy', view: 'physical' },
		],
	},
	{
		id: 'orders',
		label: 'Quản lí đơn hàng',
		icon: FiClipboard,
		view: 'orders',
	},
	{
		id: 'users',
		label: 'Quản lí người dùng',
		icon: FiUsers,
		view: 'users',
	},
	{
		id: 'support',
		label: 'Trung tâm hỗ trợ',
		icon: FiLifeBuoy,
		children: [
			{ id: 'contact', label: 'Hộp thư góp ý', view: 'contact' },
			{ id: 'complaints', label: 'Giải quyết khiếu nại', view: 'complaints' },
		],
	},
	{
		id: 'moderation',
		label: 'Kiểm duyệt',
		icon: FiShield,
		children: [
			{ id: 'avatars', label: 'Duyệt Avatar', view: 'avatars' },
			{ id: 'reports', label: 'Quản lý Báo cáo', view: 'reports' },
		],
	},
	{
		id: 'marketing',
		label: 'Marketing & Ưu đãi',
		icon: FiGift,
		children: [
			{ id: 'packs', label: 'Gói nạp Xu', view: 'packs' },
			{ id: 'vouchers', label: 'Mã giảm giá', view: 'vouchers' },
			{ id: 'giftcodes', label: 'Giftcode', view: 'giftcodes' },
			{ id: 'flash-sales', label: 'Flash Sale', view: 'flash-sales' },
			{ id: 'newsletter', label: 'Trạm Phát Tin', view: 'newsletter' },
		],
	},
];

const AdminSidebar: React.FC<AdminSidebarProps> = ({
	activeView,
	onNavigate,
	notificationCounts,
}) => {
	const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
		comics: true,
	});

	// Tự động mở nhóm đang chứa trang active
	useEffect(() => {
		const matched = MENU_ITEMS.find((item) =>
			item.children?.some((child) => child.view === activeView),
		);
		if (matched) {
			setOpenGroups((prev) => ({ ...prev, [matched.id]: true }));
		}
	}, [activeView]);

	const toggleGroup = (id: string) => {
		setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
	};

	return (
		<nav className="admin-sidebar-container" aria-label="Điều hướng quản trị">
			<div className="admin-sidebar-header">
				<h3 className="admin-brand">STORYVERSE</h3>
				<span className="admin-subtitle">Trang Quản Trị</span>
			</div>

			<div className="admin-sidebar-menu">
				{MENU_ITEMS.map((item) => {
					const hasChildren = Boolean(item.children && item.children.length > 0);
					const isChildActive = Boolean(
						item.children?.some((child) => child.view === activeView),
					);
					const isDirectActive = item.view === activeView;
					const isOpen = hasChildren && Boolean(openGroups[item.id]);
					const itemBadgeCount = hasChildren
						? getSidebarGroupCount(item.id, notificationCounts)
						: item.view
							? getSidebarViewCount(item.view, notificationCounts)
							: 0;
					const itemBadgeText = formatBadgeCount(itemBadgeCount);

					return (
						<div
							key={item.id}
							className={`admin-menu-group ${isChildActive ? 'active-group' : ''} ${isOpen ? 'is-open' : ''}`}
						>
							<button
								type="button"
								className={`admin-menu-item ${isDirectActive ? 'active' : ''} ${isChildActive ? 'has-active-child' : ''}`}
								onClick={() => {
									if (hasChildren) {
										toggleGroup(item.id);
									} else if (item.view) {
										onNavigate(item.view);
									}
								}}
								aria-expanded={hasChildren ? isOpen : undefined}
							>
								<item.icon className="admin-menu-icon" />
								<span className="admin-menu-label">{item.label}</span>
								{itemBadgeText && (
									<span
										className="admin-menu-badge"
										aria-label={`${itemBadgeCount} mục cần xử lý`}
									>
										{itemBadgeText}
									</span>
								)}
								{hasChildren && <FiChevronRight className="admin-menu-arrow" />}
							</button>

							{hasChildren && isOpen && (
								<div className="admin-submenu">
									{item.children!.map((child) => {
										const childBadgeCount = getSidebarViewCount(
											child.view,
											notificationCounts,
										);
										const childBadgeText = formatBadgeCount(childBadgeCount);

										return (
											<button
												key={child.id}
												type="button"
												className={`admin-submenu-item ${activeView === child.view ? 'active' : ''}`}
												onClick={() => onNavigate(child.view)}
											>
												<span className="admin-submenu-label">
													{child.label}
												</span>
												{childBadgeText && (
													<span
														className="admin-submenu-badge"
														aria-label={`${childBadgeCount} mục cần xử lý`}
													>
														{childBadgeText}
													</span>
												)}
											</button>
										);
									})}
								</div>
							)}
						</div>
					);
				})}
			</div>
		</nav>
	);
};

export default AdminSidebar;
