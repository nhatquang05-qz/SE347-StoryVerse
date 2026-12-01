import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { type ComicSummary, type Genre } from '../types/comicTypes';
import { type AdminNotificationSummary } from '../types/adminNotificationTypes';
import { EMPTY_ADMIN_NOTIFICATION_COUNTS } from '../utils/adminNotificationUtils';
import { FiPlus, FiHome, FiLogOut, FiMenu, FiSun, FiMoon, FiPackage } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

import AdminSidebar from '../components/admin/AdminSidebar';
import AdminNotificationBell from '../components/admin/AdminNotificationBell';
import DashboardView from '../components/admin/DashboardView';
import InventoryManagement from '../components/admin/InventoryManagement';
import UserManagement from '../components/admin/UserManagement';
import AvatarApprovalManagement from '../components/admin/AvatarApprovalManagement';
import AddComicForm from '../components/admin/AddComicForm';
import EditComicForm from '../components/admin/EditComicForm';
import ManageChapters from '../components/admin/ManageChapters';
import ComicManagementList from '../components/admin/ComicManagementList';
import AdminFilterBar, { type SortOrder } from '../components/admin/AdminFilterBar';
import PackManagement from '../components/admin/PackManagement';
import FlashSaleManagement from '../components/admin/FlashSaleManagement';
import GiftCodeManagement from '../components/admin/GiftCodeManagement';
import VoucherManagement from '../components/admin/VoucherManagement';
import OrderManagement from '../components/admin/OrderManagement';
import ContactManagement from '../components/admin/ContactManagement';
import ReportManagement from '../components/admin/ReportManagement';
import ComplaintManagement from '../components/admin/ComplaintManagement';
import NewsletterManagement from '../components/admin/NewsletterManagement';

import '../assets/styles/AdminPage.css';
import defaultAvatarImg from '../assets/images/defaultAvatar.webp';
import { isAdminUser } from '../utils/authDecisionUtils';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

export type AdminView =
	| 'dashboard'
	| 'inventory'
	| 'digital'
	| 'physical'
	| 'users'
	| 'avatars'
	| 'add'
	| 'edit'
	| 'chapters'
	| 'packs'
	| 'vouchers'
	| 'giftcodes'
	| 'flash-sales'
	| 'orders'
	| 'contact'
	| 'reports'
	| 'complaints'
	| 'newsletter';

const AdminPage: React.FC = () => {
	const { currentUser, token, logout } = useAuth();
	const { showToast } = useToast();
	const navigate = useNavigate();

	const [activeView, setActiveView] = useState<AdminView>('dashboard');
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
	const [adminTheme, setAdminTheme] = useState<'light' | 'dark'>(() => {
		const saved = localStorage.getItem('storyverse_admin_theme');
		return saved === 'dark' ? 'dark' : 'light';
	});
	const [notificationSummary, setNotificationSummary] = useState<AdminNotificationSummary>({
		counts: EMPTY_ADMIN_NOTIFICATION_COUNTS,
		totalCount: 0,
		items: [],
		updatedAt: '',
	});
	const [isNotiLoading, setIsNotiLoading] = useState(false);
	const [comics, setComics] = useState<ComicSummary[]>([]);
	const [allGenres, setAllGenres] = useState<Genre[]>([]);
	const [selectedComic, setSelectedComic] = useState<ComicSummary | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [addFormType, setAddFormType] = useState<'digital' | 'physical'>('digital');

	const [searchTerm, setSearchTerm] = useState('');
	const [statusFilter, setStatusFilter] = useState('all');
	const [sortOrder, setSortOrder] = useState<SortOrder>('newest');

	const isAdmin = isAdminUser(currentUser);

	const fetchAdminNotifications = useCallback(async () => {
		if (!isAdmin) return;
		const authToken = token || localStorage.getItem('storyverse_token');
		if (!authToken) return;

		setIsNotiLoading(true);
		try {
			const res = await fetch(`${API_BASE_URL}/admin/notifications-summary`, {
				headers: { Authorization: `Bearer ${authToken}` },
			});
			if (res.ok) {
				const data: AdminNotificationSummary = await res.json();
				setNotificationSummary({
					counts: {
						...EMPTY_ADMIN_NOTIFICATION_COUNTS,
						...(data.counts || {}),
					},
					totalCount: Number(data.totalCount || 0),
					items: Array.isArray(data.items) ? data.items : [],
					updatedAt: data.updatedAt || new Date().toISOString(),
				});
			}
		} catch (err) {
			console.error('Lỗi tải thông báo quản trị:', err);
		} finally {
			setIsNotiLoading(false);
		}
	}, [isAdmin, token]);

	useEffect(() => {
		if (!isAdmin) return;
		void fetchAdminNotifications();

		const intervalId = window.setInterval(() => {
			void fetchAdminNotifications();
		}, 30000);

		const handleFocus = () => {
			void fetchAdminNotifications();
		};
		window.addEventListener('focus', handleFocus);

		return () => {
			window.clearInterval(intervalId);
			window.removeEventListener('focus', handleFocus);
		};
	}, [isAdmin, fetchAdminNotifications]);

	useEffect(() => {
		if (isAdmin) {
			void fetchAdminNotifications();
		}
	}, [activeView, isAdmin, fetchAdminNotifications]);

	useEffect(() => {
		const html = document.documentElement;
		const prevTheme = html.getAttribute('data-theme');
		html.setAttribute('data-theme', adminTheme === 'dark' ? 'night' : 'light');

		return () => {
			if (prevTheme) {
				html.setAttribute('data-theme', prevTheme);
			} else {
				html.removeAttribute('data-theme');
			}
		};
	}, [adminTheme]);

	const toggleAdminTheme = () => {
		setAdminTheme((prev) => {
			const next = prev === 'light' ? 'dark' : 'light';
			localStorage.setItem('storyverse_admin_theme', next);
			return next;
		});
	};

	const getAvatarSrc = (url: string | null | undefined) => {
		if (!url || url === 'defaultAvatar.webp') return defaultAvatarImg;
		return url;
	};

	const fetchComicsAndGenres = async () => {
		if (
			activeView === 'dashboard' ||
			activeView === 'inventory' ||
			activeView === 'users' ||
			activeView === 'avatars' ||
			activeView === 'packs' ||
			activeView === 'vouchers' ||
			activeView === 'giftcodes' ||
			activeView === 'flash-sales' ||
			activeView === 'orders' ||
			activeView === 'contact' ||
			activeView === 'reports'
		) {
			setIsLoading(false);
			return;
		}

		setIsLoading(true);
		setError(null);
		try {
			const [comicsResponse, genresResponse] = await Promise.all([
				fetch(`${API_BASE_URL}/comics?limit=1000&includeOutOfStock=true`),
				fetch(`${API_BASE_URL}/comics/system/genres`),
			]);

			if (!comicsResponse.ok) throw new Error('Không thể tải danh sách truyện');
			const responseData = await comicsResponse.json();
			const comicsData: ComicSummary[] = Array.isArray(responseData)
				? responseData
				: responseData.data || [];
			setComics(comicsData);

			if (!genresResponse.ok) throw new Error('Không thể tải danh sách thể loại');
			const genresData: Genre[] = await genresResponse.json();
			setAllGenres(genresData);
		} catch (err: any) {
			setError(err.message);
			showToast(err.message, 'error');
		} finally {
			setIsLoading(false);
		}
	};

	useEffect(() => {
		if (isAdmin) {
			if (['digital', 'physical', 'add', 'edit', 'chapters'].includes(activeView)) {
				fetchComicsAndGenres();
			} else {
				setIsLoading(false);
			}
		}
	}, [isAdmin, activeView]);

	const filteredComics = useMemo(() => {
		let comicsToFilter = [...comics];
		if (searchTerm) {
			comicsToFilter = comicsToFilter.filter((comic) =>
				comic.title.toLowerCase().includes(searchTerm.toLowerCase()),
			);
		}
		if (statusFilter !== 'all') {
			comicsToFilter = comicsToFilter.filter((comic) => comic.status === statusFilter);
		}
		switch (sortOrder) {
			case 'newest':
				comicsToFilter.sort((a, b) => b.id - a.id);
				break;
			case 'oldest':
				comicsToFilter.sort((a, b) => a.id - b.id);
				break;
			case 'title-az':
				comicsToFilter.sort((a, b) => a.title.localeCompare(b.title));
				break;
			case 'title-za':
				comicsToFilter.sort((a, b) => b.title.localeCompare(a.title));
				break;
		}
		return comicsToFilter;
	}, [comics, searchTerm, statusFilter, sortOrder]);

	const handleSelectEdit = (comic: ComicSummary) => {
		setSelectedComic(comic);
		setActiveView('edit');
	};
	const handleSelectChapters = (comic: ComicSummary) => {
		setSelectedComic(comic);
		setActiveView('chapters');
	};
	const handleDeleteComic = async (comic: ComicSummary) => {
		if (!window.confirm(`XÓA vĩnh viễn truyện "${comic.title}"?`)) return;
		const token = localStorage.getItem('storyverse_token');
		try {
			const response = await fetch(`${API_BASE_URL}/comics/${comic.id}`, {
				method: 'DELETE',
				headers: { Authorization: `Bearer ${token}` },
			});
			const data = await response.json();
			if (!response.ok) throw new Error(data.error || 'Xóa thất bại');
			showToast('Đã xóa truyện', 'success');
			setComics((prev) => prev.filter((c) => c.id !== comic.id));
		} catch (error: any) {
			showToast(error.message, 'error');
		}
	};
	const handleFormSuccess = () => {
		const defaultView = selectedComic && !selectedComic.isDigital ? 'physical' : 'digital';
		setSelectedComic(null);
		setActiveView(defaultView);
		if (defaultView === 'digital' || defaultView === 'physical') fetchComicsAndGenres();
	};
	const handleFormCancel = () => {
		const defaultView = selectedComic && !selectedComic.isDigital ? 'physical' : 'digital';
		setSelectedComic(null);
		setActiveView(defaultView);
	};
	const handleShowAddForm = (type: 'digital' | 'physical') => {
		setAddFormType(type);
		setActiveView('add');
	};
	const handleAddSuccess = () => {
		setActiveView(addFormType);
		setSelectedComic(null);
		fetchComicsAndGenres();
	};
	const handleAddCancel = () => {
		setActiveView(addFormType);
		setSelectedComic(null);
	};

	const handleLogout = async () => {
		if (window.confirm('Đăng xuất khỏi Admin?')) {
			await logout();
			navigate('/login');
		}
	};

	const renderContent = () => {
		if (isLoading) return <div style={{ padding: '2rem' }}>Đang tải dữ liệu...</div>;
		if (error) return <div style={{ padding: '2rem', color: 'red' }}>{error}</div>;

		const digitalComics = filteredComics.filter((c) => c.isDigital);
		const physicalComics = filteredComics.filter((c) => !c.isDigital);

		const filterBar = (
			<AdminFilterBar
				searchTerm={searchTerm}
				onSearchChange={setSearchTerm}
				statusFilter={statusFilter}
				onStatusChange={setStatusFilter}
				sortOrder={sortOrder}
				onSortChange={setSortOrder}
			/>
		);

		switch (activeView) {
			case 'dashboard':
				return <DashboardView onNavigate={setActiveView} adminTheme={adminTheme} />;
			case 'inventory':
				return <InventoryManagement />;
			case 'users':
				return <UserManagement />;
			case 'avatars':
				return <AvatarApprovalManagement />;

			case 'packs':
				return <PackManagement />;
			case 'vouchers':
				return <VoucherManagement />;
			case 'giftcodes':
				return <GiftCodeManagement />;
			case 'flash-sales':
				return <FlashSaleManagement />;
			case 'newsletter':
				return <NewsletterManagement />;

			case 'orders':
				return <OrderManagement />;
			case 'contact':
				return <ContactManagement />;
			case 'complaints':
				return <ComplaintManagement />;
			case 'reports':
				return <ReportManagement />;
			case 'add':
				return (
					<AddComicForm
						allGenres={allGenres}
						onCancel={handleAddCancel}
						onSuccess={handleAddSuccess}
						initialIsDigital={addFormType === 'digital'}
					/>
				);
			case 'edit':
				return selectedComic ? (
					<EditComicForm
						comic={selectedComic}
						allGenres={allGenres}
						onCancel={handleFormCancel}
						onSuccess={handleFormSuccess}
					/>
				) : (
					<p>Lỗi</p>
				);
			case 'chapters':
				return selectedComic ? (
					<ManageChapters comic={selectedComic} onCancel={handleFormCancel} />
				) : (
					<p>Lỗi</p>
				);

			case 'physical':
				return (
					<>
						<div className="admin-header">
							<h2 style={{ margin: 0 }}>Truyện giấy ({physicalComics.length})</h2>
							<div style={{ display: 'flex', gap: '0.6rem' }}>
								<button
									className="mgmt-btn edit"
									style={{ padding: '0.65rem 1rem', fontSize: '0.9rem' }}
									onClick={() => setActiveView('inventory')}
								>
									<FiPackage /> Kho hàng
								</button>
								<button
									className="mgmt-btn add"
									onClick={() => handleShowAddForm('physical')}
								>
									<FiPlus /> Thêm Mới
								</button>
							</div>
						</div>
						{filterBar}
						<ComicManagementList
							comics={physicalComics}
							onEdit={handleSelectEdit}
							onDelete={handleDeleteComic}
							onManageChapters={handleSelectChapters}
						/>
					</>
				);
			case 'digital':
			default:
				return (
					<>
						<div className="admin-header">
							<h2 style={{ margin: 0 }}>Truyện online ({digitalComics.length})</h2>
							<button
								className="mgmt-btn add"
								onClick={() => handleShowAddForm('digital')}
							>
								<FiPlus /> Thêm Mới
							</button>
						</div>
						{filterBar}
						<ComicManagementList
							comics={digitalComics}
							onEdit={handleSelectEdit}
							onDelete={handleDeleteComic}
							onManageChapters={handleSelectChapters}
						/>
					</>
				);
		}
	};

	if (!currentUser || !isAdmin) return <div>Access Denied</div>;

	return (
		<div
			className={`admin-dashboard-layout ${mobileMenuOpen ? 'admin-menu-open' : ''}`}
			data-admin-theme={adminTheme}
			onKeyDown={(event) => {
				if (event.key === 'Escape') setMobileMenuOpen(false);
			}}
		>
			{mobileMenuOpen && <button className="admin-mobile-backdrop" aria-label="Đóng menu quản trị" onClick={() => setMobileMenuOpen(false)} />}
			<div className="admin-sidebar-wrapper" id="admin-navigation">
				<AdminSidebar
					activeView={activeView}
					onNavigate={(view) => {
						setActiveView(view);
						setMobileMenuOpen(false);
					}}
					notificationCounts={notificationSummary.counts}
				/>
			</div>

			<div className="admin-main-wrapper">
				<header className="admin-top-header">
					<button className="admin-mobile-menu-toggle" aria-label="Menu quản trị" aria-controls="admin-navigation" aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen(!mobileMenuOpen)}><FiMenu /></button>
					<div className="header-left">
						<span className="header-breadcrumb">Hệ Thống Quản Trị / StoryVerse</span>
						<span className="current-date">
							{new Date().toLocaleDateString('vi-VN', {
								weekday: 'long',
								year: 'numeric',
								month: 'long',
								day: 'numeric',
							})}
						</span>
					</div>

					<div className="header-right">
						<div className="admin-profile-menu">
							<div className="admin-info">
								<span className="admin-name">
									{currentUser.fullName || 'Admin'}
								</span>
								<span className="admin-role">Administrator</span>
							</div>
							<div className="admin-avatar">
								<img src={getAvatarSrc(currentUser.avatarUrl)} alt="Admin" />
							</div>
						</div>

						<div className="header-actions">
							<AdminNotificationBell
								summary={notificationSummary}
								isLoading={isNotiLoading}
								onRefresh={() => void fetchAdminNotifications()}
								onNavigate={(view) => {
									setActiveView(view);
									setMobileMenuOpen(false);
								}}
							/>
							<button
								type="button"
								className="header-btn theme-toggle"
								onClick={toggleAdminTheme}
								title={
									adminTheme === 'light'
										? 'Chuyển sang chế độ tối'
										: 'Chuyển sang chế độ sáng'
								}
							>
								{adminTheme === 'light' ? <FiMoon /> : <FiSun />}
								<span>{adminTheme === 'light' ? 'Tối' : 'Sáng'}</span>
							</button>
							<button
								className="header-btn home"
								onClick={() => navigate('/')}
								title="Về trang chủ"
							>
								<FiHome /> <span>Web</span>
							</button>
							<button
								className="header-btn logout"
								onClick={handleLogout}
								title="Đăng xuất"
							>
								<FiLogOut /> <span>Thoát</span>
							</button>
						</div>
					</div>
				</header>

				<main className="admin-content-scrollable">{renderContent()}</main>
			</div>
		</div>
	);
};

export default AdminPage;
