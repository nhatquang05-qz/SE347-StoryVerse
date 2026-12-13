import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
	FiShoppingCart,
	FiSearch,
	FiHeart,
	FiMenu,
	FiX,
	FiDollarSign,
	FiGift,
	FiSettings,
	FiBell,
	FiMessageSquare,
	FiInfo,
	FiAlertTriangle,
	FiChevronDown,
	FiBook,
	FiBookOpen,
	FiTag,
	FiUsers,
	FiAward,
	FiUser,
	FiLayers,
	FiPackage,
	FiLogOut,
} from 'react-icons/fi';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useNotification, type Notification } from '../contexts/NotificationContext';
import { useWishlist } from '../contexts/WishListContext';
import { sanitizeHtml } from '../utils/htmlSanitizer';
import { type ComicSummary, type Genre } from '../types/comicTypes';
import ThemeToggleButton from './common/ThemeToggleButton';
import DailyRewardModal from './common/DailyRewardModal';
import coinIcon from '../assets/images/coin.avif';
import '../assets/styles/Header.css';
import defaultAvatarImg from '../assets/images/defaultAvatar.webp';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
const MAX_SUGGESTIONS_TOTAL = 10;

const formatPrice = (price: number) => {
	if (price === 0) return 'Miễn phí';
	return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
};

const formatTimeAgo = (dateString: string) => {
	const date = new Date(dateString);
	const now = new Date();
	const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

	if (seconds < 60) return 'Vừa xong';
	const minutes = Math.floor(seconds / 60);
	if (minutes < 60) return `${minutes} phút trước`;
	const hours = Math.floor(minutes / 60);
	if (hours < 24) return `${hours} giờ trước`;
	const days = Math.floor(hours / 24);
	return `${days} ngày trước`;
};

const Header: React.FC = () => {
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const [isMobileGenresOpen, setIsMobileGenresOpen] = useState(false);
	const [isMobileAccountOpen, setIsMobileAccountOpen] = useState(false);
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [searchTerm, setSearchTerm] = useState('');
	const [suggestions, setSuggestions] = useState<ComicSummary[]>([]);
	const [isSearchFocused, setIsSearchFocused] = useState(false);
	const [isLoadingSearch, setIsLoadingSearch] = useState(false);
	const [allGenres, setAllGenres] = useState<Genre[]>([]);

	const { cartCount, setCartIconRect } = useCart();
	const { currentUser, logout } = useAuth();
	const { showToast } = useToast();
	const { wishlistCount } = useWishlist();

	const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotification();

	const cartIconRef = useRef<HTMLAnchorElement>(null);
	const navigate = useNavigate();
	const searchBarRef = useRef<HTMLDivElement>(null);
	const searchTimeoutRef = useRef<number | null>(null);
	const location = useLocation();
	const isReaderPage = location.pathname.startsWith('/read/');

	const [isNotifOpen, setIsNotifOpen] = useState(false);
	const notifRef = useRef<HTMLDivElement>(null);
	const mobileNotifPopupRef = useRef<HTMLDivElement>(null);
	const mobileNotifBtnRef = useRef<HTMLButtonElement>(null);

	const getAvatarSrc = (url: string | null | undefined) => {
		if (!url || url === 'defaultAvatar.webp') return defaultAvatarImg;
		return url;
	};

	const closeMenu = () => {
		setIsMenuOpen(false);
		setIsMobileGenresOpen(false);
		setIsMobileAccountOpen(false);
		setIsNotifOpen(false);
	};

	const toggleMenu = () => {
		if (isMenuOpen) {
			closeMenu();
		} else {
			setIsMenuOpen(true);
		}
	};

	useEffect(() => {
		if (!isMenuOpen) return;

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				if (isNotifOpen) {
					setIsNotifOpen(false);
				} else {
					closeMenu();
				}
			}
		};

		const mediaQuery = window.matchMedia('(max-width: 87.5rem)');
		const handleBreakpointChange = (event: MediaQueryListEvent) => {
			if (!event.matches) {
				closeMenu();
			}
		};

		if (!mediaQuery.matches) {
			closeMenu();
			return;
		}

		document.addEventListener('keydown', handleKeyDown);
		mediaQuery.addEventListener('change', handleBreakpointChange);
		return () => {
			document.removeEventListener('keydown', handleKeyDown);
			mediaQuery.removeEventListener('change', handleBreakpointChange);
		};
	}, [isMenuOpen, isNotifOpen]);

	const handleCommunityClick = (e: React.MouseEvent) => {
		if (!currentUser) {
			e.preventDefault();
			showToast('Vui lòng đăng nhập để tham gia cộng đồng', 'warning');
			if (isMenuOpen) closeMenu();
		}
	};

	const handleNotificationClick = async (notif: Notification) => {
		if (notif.isRead === 0) {
			await markAsRead(notif.id);
		}

		closeMenu();

		if (notif.type === 'COMIC' && notif.referenceId) {
			navigate(`/comic/${notif.referenceId}`);
		} else if (notif.type === 'ORDER') {
			if (notif.referenceId) {
				navigate(`/orders/${notif.referenceId}`);
			} else {
				navigate(`/orders`);
			}
		} else if (notif.type === 'RECHARGE') {
			navigate(`/recharge`);
		} else if (notif.type === 'COMMUNITY') {
			navigate(`/community`);
		}
	};

	useEffect(() => {
		const handleClickOutsideNotif = (event: MouseEvent) => {
			const target = event.target as Node;
			const insideDesktopNotif = notifRef.current?.contains(target) ?? false;
			const insideMobilePopup = mobileNotifPopupRef.current?.contains(target) ?? false;
			const insideMobileBtn = mobileNotifBtnRef.current?.contains(target) ?? false;
			if (!insideDesktopNotif && !insideMobilePopup && !insideMobileBtn) {
				setIsNotifOpen(false);
			}
		};
		document.addEventListener('mousedown', handleClickOutsideNotif);
		return () => document.removeEventListener('mousedown', handleClickOutsideNotif);
	}, []);

	useEffect(() => {
		const updateCartPosition = () => {
			if (cartIconRef.current) {
				const rect = cartIconRef.current.getBoundingClientRect();
				if (rect.width > 0 && rect.height > 0) {
					setCartIconRect(rect);
				}
			}
		};

		updateCartPosition();

		const timer = setTimeout(updateCartPosition, 500);

		window.addEventListener('resize', updateCartPosition);

		return () => {
			clearTimeout(timer);
			window.removeEventListener('resize', updateCartPosition);
		};
	}, [setCartIconRect]);

	useEffect(() => {
		fetch(`${API_URL}/comics/system/genres`)
			.then((res) => res.json())
			.then((data: Genre[]) => setAllGenres(data))
			.catch((err) => console.error('Failed to fetch genres:', err));
	}, []);

	const handleLogout = async () => {
		try {
			await logout();
			closeMenu();
		} catch (error) {
			console.error('Lỗi đăng xuất:', error);
		}
	};

	const handleSearchTermChange = (value: string) => {
		setSearchTerm(value);
		setIsSearchFocused(true);

		if (searchTimeoutRef.current) {
			clearTimeout(searchTimeoutRef.current);
		}

		if (value.trim().length > 1) {
			setIsLoadingSearch(true);
			searchTimeoutRef.current = window.setTimeout(async () => {
				try {
					const response = await fetch(
						`${API_URL}/comics/search?q=${encodeURIComponent(value.trim())}&limit=${MAX_SUGGESTIONS_TOTAL}`,
					);
					if (!response.ok) throw new Error('Network response was not ok');
					const data = await response.json();

					if (Array.isArray(data)) {
						setSuggestions(data);
					} else {
						console.warn('API search response is not an array:', data);
						setSuggestions([]);
					}
				} catch (error) {
					console.error('Lỗi fetch search suggestions:', error);
					setSuggestions([]);
				} finally {
					setIsLoadingSearch(false);
				}
			}, 300);
		} else {
			setSuggestions([]);
			setIsLoadingSearch(false);
		}
	};

	const handleSearchFocus = () => {
		setIsSearchFocused(true);
		if (searchTerm.trim().length > 1 && suggestions.length === 0 && !isLoadingSearch) {
			handleSearchTermChange(searchTerm);
		}
	};

	const handleSearchSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (searchTerm.trim()) {
			navigate(`/search?q=${encodeURIComponent(searchTerm.trim())}`);
			setSearchTerm('');
			setSuggestions([]);
			setIsSearchFocused(false);
			closeMenu();
		}
	};

	const handleSuggestionClick = (comicId: number) => {
		setSearchTerm('');
		setSuggestions([]);
		setIsSearchFocused(false);
		navigate(`/comic/${comicId}`);
	};

	const handleOpenRewardModal = (
		e: React.MouseEvent<HTMLDivElement> | React.MouseEvent<HTMLButtonElement>,
	) => {
		e.preventDefault();
		if (!currentUser) {
			navigate('/login');
			return;
		}
		setIsModalOpen(true);
		if (isMenuOpen) {
			closeMenu();
		}
	};

	const canClaimReward = currentUser
		? (() => {
				const today = new Date();
				const lastLoginDate = new Date(currentUser.lastDailyLogin);
				return !(
					today.getFullYear() === lastLoginDate.getFullYear() &&
					today.getMonth() === lastLoginDate.getMonth() &&
					today.getDate() === lastLoginDate.getDate()
				);
			})()
		: false;

	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (searchBarRef.current && !searchBarRef.current.contains(event.target as Node)) {
				setSuggestions([]);
				setIsSearchFocused(false);
			}
		};
		document.addEventListener('mousedown', handleClickOutside);
		return () => document.removeEventListener('mousedown', handleClickOutside);
	}, [searchBarRef]);

	const isActive = (path: string) => {
		return location.pathname.startsWith(path);
	};

	const safeSuggestions = Array.isArray(suggestions) ? suggestions : [];
	const showSuggestionsDropdown =
		(safeSuggestions.length > 0 || isLoadingSearch) && isSearchFocused;

	const digitalSuggestions = safeSuggestions.filter((comic) => (comic as any).isDigital === 1);
	const physicalSuggestions = safeSuggestions.filter((comic) => (comic as any).isDigital === 0);

	const renderNotificationContent = (showCloseButton = false) => (
		<>
			<div className="notification-header">
				<h3>Thông báo</h3>
				<div className="notification-header-actions">
					{unreadCount > 0 && (
						<button type="button" className="mark-all-read" onClick={markAllAsRead}>
							Đánh dấu tất cả đã đọc
						</button>
					)}
					{showCloseButton && (
						<button
							type="button"
							className="notif-close-btn"
							onClick={() => setIsNotifOpen(false)}
							aria-label="Đóng thông báo"
						>
							<FiX />
						</button>
					)}
				</div>
			</div>
			<div className="notification-list">
				{notifications.length > 0 ? (
					notifications.map((notif) => (
						<div
							key={notif.id}
							className={`notification-item ${notif.isRead === 0 ? 'unread' : ''}`}
							onClick={() => handleNotificationClick(notif)}
						>
							<div className="notif-icon-wrapper">
								{notif.imageUrl ? (
									<img
										src={notif.imageUrl}
										alt=""
										className="notif-img"
										onError={(e) => {
											e.currentTarget.src = defaultAvatarImg;
										}}
									/>
								) : notif.type === 'ORDER' ? (
									<FiShoppingCart size={20} color="#52c41a" />
								) : notif.type === 'RECHARGE' ? (
									<FiDollarSign size={20} color="#faad14" />
								) : notif.type === 'COMMUNITY' ? (
									<FiMessageSquare size={20} color="#1890ff" />
								) : notif.type === 'SYSTEM' ? (
									<FiAlertTriangle size={20} color="#f5222d" />
								) : (
									<FiInfo size={20} />
								)}
							</div>
							<div className="notif-content">
								<p className="notif-message">
									<span
										dangerouslySetInnerHTML={{
											__html: sanitizeHtml(notif.message),
										}}
									/>
								</p>
								<span className="notif-time">{formatTimeAgo(notif.createdAt)}</span>
							</div>
							{notif.isRead === 0 && (
								<div
									style={{
										width: 8,
										height: 8,
										borderRadius: '50%',
										background: 'var(--clr-primary)',
										alignSelf: 'center',
									}}
								></div>
							)}
						</div>
					))
				) : (
					<div className="notification-empty">
						<p>Bạn chưa có thông báo nào</p>
					</div>
				)}
			</div>
		</>
	);

	return (
		<header className={`header ${isReaderPage ? 'header-no-sticky' : ''}`}>
			<div className="header-container">
				<Link to="/" className="logo">
					StoryVerse
				</Link>

				<nav className="nav-desktop">
					<Link
						to="/physical-comics"
						className={isActive('/physical-comics') ? 'active' : ''}
					>
						Truyện giấy
					</Link>
					<Link
						to="/digital-comics"
						className={isActive('/digital-comics') ? 'active' : ''}
					>
						Đọc online
					</Link>

					<div className="dropdown mega-dropdown">
						<button className={`dropdown-btn ${isActive('/genres') ? 'active' : ''}`}>
							Thể loại
						</button>
						<div className="dropdown-content genre-list">
							{allGenres.length > 0 ? (
								allGenres.map((genre) => (
									<Link
										key={genre.id}
										to={`/genres/${genre.name}`}
										onClick={() => setIsMenuOpen(false)}
									>
										{genre.name}
									</Link>
								))
							) : (
								<span
									style={{
										padding: '12px 16px',
										display: 'block',
										color: 'var(--clr-text-secondary)',
									}}
								>
									Đang tải...
								</span>
							)}
						</div>
					</div>

					<Link
						to="/community"
						className={isActive('/community') ? 'active' : ''}
						onClick={handleCommunityClick}
					>
						Cộng đồng
					</Link>
					<Link to="/about-us" className={isActive('/about-us') ? 'active' : ''}>
						Giới thiệu
					</Link>
					<Link to="/ranking" className={isActive('/ranking') ? 'active' : ''}>
						Bảng xếp hạng
					</Link>
				</nav>

				<div className="header-actions">
					<div className="search-filter-group">
						<div className="search-wrapper" ref={searchBarRef}>
							<form onSubmit={handleSearchSubmit} className="search-bar">
								<input
									type="text"
									placeholder="Tìm kiếm truyện..."
									value={searchTerm}
									onChange={(e) => handleSearchTermChange(e.target.value)}
									onFocus={handleSearchFocus}
								/>
								<button type="submit" className="search-btn">
									<FiSearch />
								</button>
							</form>

							{showSuggestionsDropdown && (
								<div className="search-suggestions-dropdown">
									{isLoadingSearch && (
										<div className="suggestion-item">Đang tìm...</div>
									)}

									{!isLoadingSearch &&
										searchTerm.trim().length > 1 &&
										safeSuggestions.length === 0 && (
											<div className="suggestion-item">
												Không tìm thấy kết quả nào.
											</div>
										)}

									{digitalSuggestions.length > 0 && (
										<div className="suggestion-section">
											<h5 className="suggestion-section-title">
												Truyện Online
											</h5>
											{digitalSuggestions.map((comic) => (
												<div
													key={`digital-${comic.id}`}
													className="suggestion-item"
													onClick={() => handleSuggestionClick(comic.id)}
												>
													<img
														src={comic.coverImageUrl}
														alt={comic.title}
													/>
													<div>
														<p className="suggestion-title">
															{comic.title}
														</p>
														<p
															className="suggestion-author"
															style={{ fontSize: '0.75rem' }}
														>
															{comic.author}
														</p>
													</div>
												</div>
											))}
										</div>
									)}

									{digitalSuggestions.length > 0 &&
										physicalSuggestions.length > 0 && (
											<hr className="suggestion-divider" />
										)}

									{physicalSuggestions.length > 0 && (
										<div className="suggestion-section">
											<h5 className="suggestion-section-title">
												Truyện giấy
											</h5>
											{physicalSuggestions.map((comic) => (
												<div
													key={`physical-${comic.id}`}
													className="suggestion-item"
													onClick={() => handleSuggestionClick(comic.id)}
												>
													<img
														src={comic.coverImageUrl}
														alt={comic.title}
													/>
													<div>
														<p className="suggestion-title">
															{comic.title}
														</p>
														{comic.price > 0 && (
															<p className="suggestion-price">
																{formatPrice(comic.price)}
															</p>
														)}
														<p className="suggestion-author">
															{comic.author}
														</p>
													</div>
												</div>
											))}
										</div>
									)}

									{searchTerm.trim().length > 1 && !isLoadingSearch && (
										<Link
											to={`/search?q=${encodeURIComponent(searchTerm)}`}
											onClick={() => {
												setSuggestions([]);
												setIsSearchFocused(false);
											}}
											className="suggestion-view-all"
										>
											Xem tất cả kết quả cho "{searchTerm}"
										</Link>
									)}
								</div>
							)}
						</div>
					</div>

					<ThemeToggleButton />

					{currentUser && (
						<div
							className={`action-icon daily-reward-icon-wrapper ${canClaimReward ? 'can-claim-wrapper' : ''}`}
							onClick={handleOpenRewardModal}
							aria-label="Nhận thưởng hàng ngày"
						>
							<FiGift className="daily-reward-icon" />
							{canClaimReward && (
								<span className="daily-reward-tooltip">
									Bạn có quà hàng ngày chưa nhận
								</span>
							)}
						</div>
					)}

					<Link to="/wishlist" className="action-icon" aria-label="Danh sách yêu thích">
						<FiHeart />
						{wishlistCount > 0 && (
							<span className="wishlist-badge">
								{wishlistCount > 99 ? '99+' : wishlistCount}
							</span>
						)}
					</Link>

					<Link
						ref={cartIconRef}
						to="/cart"
						className="action-icon cart-icon-link"
						aria-label="Giỏ hàng"
					>
						<FiShoppingCart />
						{cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
					</Link>

					{currentUser ? (
						<>
							<div className="notification-wrapper" ref={notifRef}>
								<button
									className="action-icon notification-btn"
									onClick={() => setIsNotifOpen(!isNotifOpen)}
									aria-label="Thông báo"
								>
									<FiBell className={unreadCount > 0 ? 'bell-shake' : ''} />
									{unreadCount > 0 && (
										<span className="notification-badge">
											{unreadCount > 99 ? '99+' : unreadCount}
										</span>
									)}
								</button>

								{isNotifOpen && !isMenuOpen && (
									<div className="notification-dropdown">
										{renderNotificationContent()}
									</div>
								)}
							</div>

							<div className="dropdown">
								<button className="action-icon user-icon" aria-label="Tài khoản">
									<img
										src={getAvatarSrc(currentUser.avatarUrl)}
										alt="Avatar"
										className="user-avatar-icon"
										onError={(e) => {
											e.currentTarget.src = defaultAvatarImg;
										}}
									/>
								</button>
								<div className="dropdown-content user-dropdown">
									<Link to="/profile">Tài Khoản Của Tôi</Link>
									<Link to="/recharge">Nạp Xu</Link>
									<Link to="/giftcode">Nhập Giftcode</Link>
									<Link to="/my-library">Thư Viện Số</Link>
									<Link to="/orders">Lịch Sử Mua Hàng</Link>
									<Link to="/settings">Cài Đặt</Link>
									<button onClick={handleLogout} className="logout-btn">
										Đăng Xuất
									</button>
								</div>
							</div>

							<div className="coin-balance-display">
								<img
									src={coinIcon}
									alt="Xu"
									className="coin-icon"
									style={{ width: '30px', height: '30px' }}
								/>
								<span className="coin-amount">{currentUser.coinBalance}</span>
							</div>
						</>
					) : (
						<Link to="/login" className="login-btn">
							Đăng Nhập
						</Link>
					)}

					<button
						className="menu-toggle"
						onClick={toggleMenu}
						aria-label={isMenuOpen ? 'Đóng menu' : 'Mở menu'}
						aria-expanded={isMenuOpen}
					>
						{isMenuOpen ? <FiX /> : <FiMenu />}
					</button>
				</div>
			</div>

			{isMenuOpen && (
				<>
					<div
						className="nav-mobile-backdrop"
						onClick={closeMenu}
						aria-hidden="true"
					/>
					{currentUser && isNotifOpen && (
						<div
							ref={mobileNotifPopupRef}
							className="notification-dropdown nav-mobile-notif-popup"
							role="dialog"
							aria-label="Thông báo"
						>
							{renderNotificationContent(true)}
						</div>
					)}
					<nav className="nav-mobile" aria-label="Menu điều hướng">
						<div className="nav-mobile-search">
							<form
								onSubmit={handleSearchSubmit}
								className="search-bar mobile-search-bar"
							>
								<input
									type="text"
									placeholder="Tìm kiếm truyện..."
									value={searchTerm}
									onChange={(e) => handleSearchTermChange(e.target.value)}
									onFocus={handleSearchFocus}
								/>
								<button
									type="submit"
									className="search-btn"
									aria-label="Tìm kiếm"
								>
									<FiSearch />
								</button>
							</form>
						</div>

						<div className="nav-mobile-group">
							<Link
								to="/physical-comics"
								onClick={closeMenu}
								className={`nav-mobile-item ${isActive('/physical-comics') ? 'is-active' : ''}`}
							>
								<FiBook className="nav-mobile-item-icon" />
								<span>Truyện giấy</span>
							</Link>
							<Link
								to="/digital-comics"
								onClick={closeMenu}
								className={`nav-mobile-item ${isActive('/digital-comics') ? 'is-active' : ''}`}
							>
								<FiBookOpen className="nav-mobile-item-icon" />
								<span>Đọc Online</span>
							</Link>

							<div className="nav-mobile-accordion">
								<button
									type="button"
									className={`nav-mobile-item nav-mobile-accordion-trigger ${isMobileGenresOpen ? 'is-open' : ''} ${isActive('/genres') ? 'is-active' : ''}`}
									onClick={() => setIsMobileGenresOpen((prev) => !prev)}
									aria-expanded={isMobileGenresOpen}
								>
									<FiTag className="nav-mobile-item-icon" />
									<span className="nav-mobile-item-label">Thể loại</span>
									<FiChevronDown
										className={`nav-mobile-chevron ${isMobileGenresOpen ? 'is-rotated' : ''}`}
										aria-hidden="true"
									/>
								</button>

								{isMobileGenresOpen && (
									<div className="nav-mobile-submenu nav-mobile-genre-list">
										{allGenres.length > 0 ? (
											allGenres.map((genre) => (
												<Link
													key={genre.id}
													to={`/genres/${genre.name}`}
													onClick={closeMenu}
													className="nav-mobile-subitem"
												>
													{genre.name}
												</Link>
											))
										) : (
											<span className="nav-mobile-submenu-empty">
												Đang tải thể loại...
											</span>
										)}
									</div>
								)}
							</div>

							<Link
								to="/community"
								onClick={(e) => {
									handleCommunityClick(e);
									if (currentUser) closeMenu();
								}}
								className={`nav-mobile-item ${isActive('/community') ? 'is-active' : ''}`}
							>
								<FiUsers className="nav-mobile-item-icon" />
								<span>Cộng đồng</span>
							</Link>
							<Link
								to="/about-us"
								onClick={closeMenu}
								className={`nav-mobile-item ${isActive('/about-us') ? 'is-active' : ''}`}
							>
								<FiInfo className="nav-mobile-item-icon" />
								<span>Giới thiệu</span>
							</Link>
							<Link
								to="/ranking"
								onClick={closeMenu}
								className={`nav-mobile-item ${isActive('/ranking') ? 'is-active' : ''}`}
							>
								<FiAward className="nav-mobile-item-icon" />
								<span>Bảng xếp hạng</span>
							</Link>
						</div>

						<div className="nav-mobile-separator" />

						<div className="nav-mobile-group">
							<Link
								to="/wishlist"
								onClick={closeMenu}
								className={`nav-mobile-item ${isActive('/wishlist') ? 'is-active' : ''}`}
							>
								<FiHeart className="nav-mobile-item-icon" />
								<span className="nav-mobile-item-label">Yêu thích</span>
								{wishlistCount > 0 && (
									<span className="nav-mobile-pill is-highlight">
										{wishlistCount > 99 ? '99+' : wishlistCount}
									</span>
								)}
							</Link>
							<Link
								to="/cart"
								onClick={closeMenu}
								className={`nav-mobile-item ${isActive('/cart') ? 'is-active' : ''}`}
							>
								<FiShoppingCart className="nav-mobile-item-icon" />
								<span className="nav-mobile-item-label">Giỏ hàng</span>
								<span className="nav-mobile-pill">{cartCount}</span>
							</Link>

							{currentUser && (
								<>
									<button
										ref={mobileNotifBtnRef}
										type="button"
										className={`nav-mobile-item ${isNotifOpen ? 'is-open' : ''}`}
										onClick={() => setIsNotifOpen((prev) => !prev)}
										aria-expanded={isNotifOpen}
									>
										<FiBell className="nav-mobile-item-icon" />
										<span className="nav-mobile-item-label">Thông báo</span>
										{unreadCount > 0 && (
											<span className="nav-mobile-pill is-highlight">
												{unreadCount > 99 ? '99+' : unreadCount}
											</span>
										)}
									</button>

									<button
										type="button"
										className={`nav-mobile-item daily-reward-btn ${canClaimReward ? 'can-claim' : ''}`}
										onClick={handleOpenRewardModal}
									>
										<FiGift className="nav-mobile-item-icon" />
										<span className="nav-mobile-item-label">
											{canClaimReward
												? 'Nhận thưởng hàng ngày'
												: 'Đã nhận thưởng'}
										</span>
									</button>
								</>
							)}
						</div>

						<div className="nav-mobile-separator" />

						{currentUser ? (
							<div className="nav-mobile-group">
								<div className="nav-mobile-accordion">
									<button
										type="button"
										className={`nav-mobile-item nav-mobile-account-trigger ${isMobileAccountOpen ? 'is-open' : ''}`}
										onClick={() => setIsMobileAccountOpen((prev) => !prev)}
										aria-expanded={isMobileAccountOpen}
									>
										<img
											src={getAvatarSrc(currentUser.avatarUrl)}
											alt="Avatar"
											className="user-avatar-icon small"
											onError={(e) => {
												e.currentTarget.src = defaultAvatarImg;
											}}
										/>
										<div className="nav-mobile-account-meta">
											<span className="nav-mobile-account-title">
												Tài khoản của tôi
											</span>
											<span className="nav-mobile-coin-badge">
												<img
													src={coinIcon}
													alt="Xu"
													className="nav-mobile-coin-icon"
												/>
												<span>{currentUser.coinBalance} Xu</span>
											</span>
										</div>
										<FiChevronDown
											className={`nav-mobile-chevron ${isMobileAccountOpen ? 'is-rotated' : ''}`}
											aria-hidden="true"
										/>
									</button>

									{isMobileAccountOpen && (
										<div className="nav-mobile-submenu">
											<Link
												to="/profile"
												onClick={closeMenu}
												className="nav-mobile-subitem"
											>
												<FiUser className="nav-mobile-subitem-icon" />
												<span>Hồ sơ cá nhân</span>
											</Link>
											<Link
												to="/recharge"
												onClick={closeMenu}
												className="nav-mobile-subitem"
											>
												<FiDollarSign className="nav-mobile-subitem-icon" />
												<span>Nạp Xu</span>
											</Link>
											<Link
												to="/giftcode"
												onClick={closeMenu}
												className="nav-mobile-subitem"
											>
												<FiGift className="nav-mobile-subitem-icon" />
												<span>Nhập Giftcode</span>
											</Link>
											<Link
												to="/my-library"
												onClick={closeMenu}
												className="nav-mobile-subitem"
											>
												<FiLayers className="nav-mobile-subitem-icon" />
												<span>Thư viện số</span>
											</Link>
											<Link
												to="/orders"
												onClick={closeMenu}
												className="nav-mobile-subitem"
											>
												<FiPackage className="nav-mobile-subitem-icon" />
												<span>Lịch sử mua hàng</span>
											</Link>
											<Link
												to="/settings"
												onClick={closeMenu}
												className="nav-mobile-subitem"
											>
												<FiSettings className="nav-mobile-subitem-icon" />
												<span>Cài đặt</span>
											</Link>
											<button
												type="button"
												onClick={handleLogout}
												className="nav-mobile-subitem nav-mobile-logout-btn"
											>
												<FiLogOut className="nav-mobile-subitem-icon" />
												<span>Đăng xuất</span>
											</button>
										</div>
									)}
								</div>
							</div>
						) : (
							<div className="nav-mobile-footer">
								<Link
									to="/login"
									onClick={closeMenu}
									className="nav-mobile-login-btn"
								>
									Đăng nhập
								</Link>
							</div>
						)}
					</nav>
				</>
			)}

			<DailyRewardModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
		</header>
	);
};

export default Header;
