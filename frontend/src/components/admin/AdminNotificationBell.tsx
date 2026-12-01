import React, { useState, useRef, useEffect, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
	Bell,
	CheckCircle2,
	ChevronRight,
	ClipboardList,
	LifeBuoy,
	Mail,
	RefreshCw,
	ShieldAlert,
	UserCheck,
} from 'lucide-react';
import type { AdminView } from '../../pages/AdminPage';
import type {
	AdminNotificationCategory,
	AdminNotificationGroup,
	AdminNotificationSummary,
} from '../../types/adminNotificationTypes';
import {
	filterNotificationItemsByGroup,
	formatBadgeCount,
	formatRelativeTimeVi,
	getCategoryLabel,
} from '../../utils/adminNotificationUtils';
import '../../assets/styles/AdminNotificationBell.css';

interface AdminNotificationBellProps {
	summary: AdminNotificationSummary;
	isLoading: boolean;
	onRefresh: () => void;
	onNavigate: (view: AdminView) => void;
}

type FilterGroup = 'all' | AdminNotificationGroup;

const CATEGORY_ICON_MAP: Record<AdminNotificationCategory, React.ElementType> = {
	contact: Mail,
	complaints: LifeBuoy,
	avatars: UserCheck,
	reports: ShieldAlert,
	orders: ClipboardList,
};

const AdminNotificationBell: React.FC<AdminNotificationBellProps> = ({
	summary,
	isLoading,
	onRefresh,
	onNavigate,
}) => {
	const [isOpen, setIsOpen] = useState(false);
	const [activeGroup, setActiveGroup] = useState<FilterGroup>('all');
	const containerRef = useRef<HTMLDivElement>(null);

	const totalBadgeText = formatBadgeCount(summary.totalCount);

	useEffect(() => {
		if (!isOpen) return;

		const handleClickOutside = (event: MouseEvent) => {
			if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
				setIsOpen(false);
			}
		};

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				setIsOpen(false);
			}
		};

		document.addEventListener('mousedown', handleClickOutside);
		document.addEventListener('keydown', handleKeyDown);
		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
			document.removeEventListener('keydown', handleKeyDown);
		};
	}, [isOpen]);

	const filterTabs = useMemo(
		() => [
			{ id: 'all' as FilterGroup, label: 'Tất cả', count: summary.totalCount },
			{ id: 'support' as FilterGroup, label: 'Hỗ trợ', count: summary.counts.support },
			{
				id: 'moderation' as FilterGroup,
				label: 'Kiểm duyệt',
				count: summary.counts.moderation,
			},
			{ id: 'orders' as FilterGroup, label: 'Đơn hàng', count: summary.counts.orders },
		],
		[summary],
	);

	const filteredItems = useMemo(
		() => filterNotificationItemsByGroup(summary.items, activeGroup),
		[summary.items, activeGroup],
	);

	const handleToggle = () => {
		const nextOpen = !isOpen;
		setIsOpen(nextOpen);
		if (nextOpen) {
			onRefresh();
		}
	};

	const handleSelectItem = (view: AdminView) => {
		onNavigate(view);
		setIsOpen(false);
	};

	return (
		<div className="admin-noti-wrapper" ref={containerRef}>
			<button
				type="button"
				className={`header-btn admin-noti-trigger ${summary.totalCount > 0 ? 'has-unread' : ''} ${isOpen ? 'is-open' : ''}`}
				onClick={handleToggle}
				title={
					summary.totalCount > 0
						? `Có ${summary.totalCount} mục cần xử lý`
						: 'Thông báo quản trị'
				}
				aria-label={`Thông báo quản trị${summary.totalCount > 0 ? `, ${summary.totalCount} mục cần xử lý` : ''}`}
				aria-expanded={isOpen}
				aria-haspopup="menu"
			>
				<Bell size={16} className="admin-noti-bell-icon" />
				{totalBadgeText && (
					<span className="admin-noti-count-badge" aria-hidden="true">
						{totalBadgeText}
					</span>
				)}
			</button>

			<AnimatePresence>
				{isOpen && (
					<motion.div
						className="admin-noti-dropdown"
						role="menu"
						aria-label="Danh sách thông báo quản trị"
						initial={{ opacity: 0, y: -8, scale: 0.98 }}
						animate={{ opacity: 1, y: 0, scale: 1 }}
						exit={{ opacity: 0, y: -6, scale: 0.98 }}
						transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
					>
						<div className="admin-noti-header">
							<div className="admin-noti-header-title">
								<h4>Thông báo quản trị</h4>
								{summary.totalCount > 0 && (
									<span className="admin-noti-header-pill">
										{summary.totalCount} cần xử lý
									</span>
								)}
							</div>
							<button
								type="button"
								className={`admin-noti-refresh-btn ${isLoading ? 'is-spinning' : ''}`}
								onClick={onRefresh}
								disabled={isLoading}
								title="Làm mới thông báo"
								aria-label="Làm mới thông báo"
							>
								<RefreshCw size={14} />
							</button>
						</div>

						<div className="admin-noti-filters" role="tablist">
							{filterTabs.map((tab) => (
								<button
									key={tab.id}
									type="button"
									role="tab"
									aria-selected={activeGroup === tab.id}
									className={`admin-noti-filter-chip ${activeGroup === tab.id ? 'active' : ''}`}
									onClick={() => setActiveGroup(tab.id)}
								>
									<span>{tab.label}</span>
									{tab.count > 0 && (
										<span className="admin-noti-filter-count">
											{formatBadgeCount(tab.count)}
										</span>
									)}
								</button>
							))}
						</div>

						<div className="admin-noti-list">
							{filteredItems.length === 0 ? (
								<div className="admin-noti-empty">
									<CheckCircle2 size={28} className="admin-noti-empty-icon" />
									<p className="admin-noti-empty-title">
										Không có mục nào cần xử lý
									</p>
									<span className="admin-noti-empty-sub">
										Hệ thống đang ở trạng thái ổn định.
									</span>
								</div>
							) : (
								filteredItems.map((item) => {
									const IconComponent = CATEGORY_ICON_MAP[item.category];
									return (
										<button
											key={item.id}
											type="button"
											role="menuitem"
											className="admin-noti-item"
											onClick={() => handleSelectItem(item.category)}
										>
											<span
												className={`admin-noti-item-icon group-${item.group}`}
												aria-hidden="true"
											>
												<IconComponent size={16} />
											</span>
											<div className="admin-noti-item-body">
												<div className="admin-noti-item-top">
													<span className="admin-noti-item-title">
														{item.title}
													</span>
												</div>
												{item.description && (
													<p className="admin-noti-item-desc">
														{item.description}
													</p>
												)}
												<div className="admin-noti-item-meta">
													<span
														className={`admin-noti-item-tag group-${item.group}`}
													>
														{getCategoryLabel(item.category)}
													</span>
													<span className="admin-noti-item-time">
														{formatRelativeTimeVi(item.createdAt)}
													</span>
												</div>
											</div>
											<ChevronRight
												size={15}
												className="admin-noti-item-arrow"
											/>
										</button>
									);
								})
							)}
						</div>

						<div className="admin-noti-footer">
							<button
								type="button"
								className="admin-noti-quick-link"
								onClick={() => handleSelectItem('contact')}
							>
								Góp ý ({summary.counts.contact})
							</button>
							<button
								type="button"
								className="admin-noti-quick-link"
								onClick={() => handleSelectItem('complaints')}
							>
								Khiếu nại ({summary.counts.complaints})
							</button>
							<button
								type="button"
								className="admin-noti-quick-link"
								onClick={() => handleSelectItem('reports')}
							>
								Báo cáo ({summary.counts.reports})
							</button>
							<button
								type="button"
								className="admin-noti-quick-link"
								onClick={() => handleSelectItem('avatars')}
							>
								Avatar ({summary.counts.avatars})
							</button>
						</div>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
};

export default AdminNotificationBell;
