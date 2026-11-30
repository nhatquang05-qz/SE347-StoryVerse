import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
	Award,
	Calendar,
	Camera,
	Coins,
	Loader2,
	Lock,
	Mail,
	Phone,
	Save,
	Sparkles,
	Trophy,
	Upload,
	User as UserIcon,
	X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import ProfileSideBar from '../components/common/ProfileSideBar';
import { useToast } from '../contexts/ToastContext';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import '../assets/styles/ProfilePage.css';
import LoadingPage from '../components/common/Loading/LoadingScreen';
import TransactionHistory from '../components/common/TransactionHistory';
import AddressManagementPage from './AddressManagementPage';
import defaultAvatarImg from '../assets/images/defaultAvatar.webp';
import { LEVEL_SYSTEMS, getTextColorForBackground } from '../utils/authUtils';
import MyLibraryPage from './MyLibraryPage';
import ChangePasswordTab from '../components/common/ChangePasswordTab';
import { getApiBaseUrl } from '../utils/apiConfig';

interface LevelSelectorProps {
	currentUserLevel: number;
	currentSystemKey: string;
	onSystemChange: (newSystemKey: string) => void;
	currentLevelColor: string;
}

const LevelSystemSelector: React.FC<LevelSelectorProps> = React.lazy(
	() => import('../components/common/LevelSystemSelector'),
);

const MOTION_EASING = [0.22, 1, 0.36, 1] as const;

const ProfilePage: React.FC = () => {
	const {
		currentUser,
		updateProfile,
		updateAvatar,
		getLevelColor,
		selectedSystemKey,
		updateSelectedSystemKey,
		getEquivalentLevelTitle,
		loading,
		logout,
		token,
	} = useAuth();
	const { showToast } = useToast();
	const expProgress = Number.isFinite(currentUser?.exp)
		? Math.max(0, Math.min(100, currentUser?.exp ?? 0))
		: 0;
	const fileInputRef = useRef<HTMLInputElement>(null);
	const navigate = useNavigate();
	const location = useLocation();
	const [activeTab, setActiveTab] = useState('info');

	const apiUrl = getApiBaseUrl();

	useEffect(() => {
		const params = new URLSearchParams(location.search);
		const tabParam = params.get('tab');

		if (
			tabParam &&
			['info', 'history', 'addresses', 'my-library', 'password'].includes(tabParam)
		) {
			setActiveTab(tabParam);
		} else {
			setActiveTab('info');
		}
	}, [location.search]);

	const [formData, setFormData] = useState({
		fullName: '',
		phone: '',
	});
	const [isSaving, setIsSaving] = useState(false);
	const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
	const [avatarFile, setAvatarFile] = useState<File | null>(null);

	useEffect(() => {
		if (currentUser) {
			setFormData({
				fullName: currentUser.fullName || '',
				phone: currentUser.phone || '',
			});
			setAvatarPreview(currentUser.avatarUrl);
			setAvatarFile(null);
		}
	}, [currentUser]);

	const nextTierInfo = useMemo(() => {
		if (!currentUser) return null;
		const activeSystem =
			LEVEL_SYSTEMS.find((s) => s.key === selectedSystemKey) || LEVEL_SYSTEMS[0];
		for (let i = 0; i < activeSystem.minLevels.length; i++) {
			if (activeSystem.minLevels[i] > currentUser.level) {
				return {
					title: activeSystem.levels[i],
					minLevel: activeSystem.minLevels[i],
					levelsRemaining: activeSystem.minLevels[i] - currentUser.level,
				};
			}
		}
		return null;
	}, [currentUser, selectedSystemKey]);

	const getAvatarSrc = (url: string | null | undefined) => {
		if (!url || url === 'defaultAvatar.webp') return defaultAvatarImg;
		return url;
	};

	if (loading) return <LoadingPage />;

	if (!currentUser) {
		return (
			<div className="profile-page-not-logged">
				<h2>Bạn cần đăng nhập để xem thông tin hồ sơ.</h2>
				<Link to="/login" className="detail-order-btn" style={{ marginTop: '1rem' }}>
					Đi đến trang đăng nhập
				</Link>
			</div>
		);
	}

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setFormData({ ...formData, [e.target.name]: e.target.value });
	};

	const handleLevelSystemChange = async (newSystemKey: string) => {
		try {
			if (!token) {
				showToast('Bạn chưa đăng nhập hoặc phiên làm việc hết hạn.', 'error');
				return;
			}
			const response = await fetch(`${apiUrl}/users/level-system`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
				body: JSON.stringify({ systemKey: newSystemKey }),
			});

			if (!response.ok) {
				const contentType = response.headers.get('content-type');
				if (contentType && contentType.indexOf('application/json') !== -1) {
					const errorData = await response.json();
					throw new Error(errorData.error || 'Lỗi khi cập nhật hệ thống cấp bậc');
				} else {
					const textError = await response.text();
					throw new Error(textError || `Lỗi máy chủ (${response.status})`);
				}
			}
			updateSelectedSystemKey(newSystemKey);
			showToast(`Đã đổi hệ thống cấp bậc thành ${newSystemKey}`, 'success');
		} catch (error: unknown) {
			console.error('Lỗi cập nhật level system:', error);
			const message =
				error instanceof Error
					? error.message
					: 'Không thể lưu thay đổi hệ thống cấp bậc.';
			showToast(message, 'error');
		}
	};

	const handleSave = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!formData.fullName || !formData.phone) {
			showToast('Vui lòng điền đầy đủ Họ tên và Số điện thoại.', 'warning');
			return;
		}
		setIsSaving(true);
		try {
			await updateProfile({ fullName: formData.fullName, phone: formData.phone });
		} catch (error) {
			console.error('Lỗi khi cập nhật hồ sơ:', error);
		} finally {
			setIsSaving(false);
		}
	};

	const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files && e.target.files[0]) {
			const file = e.target.files[0];
			setAvatarFile(file);
			const reader = new FileReader();
			reader.onloadend = () => {
				setAvatarPreview(reader.result as string);
			};
			reader.readAsDataURL(file);
		}
	};

	const handleCancelAvatarPreview = () => {
		setAvatarFile(null);
		setAvatarPreview(currentUser.avatarUrl);
		if (fileInputRef.current) {
			fileInputRef.current.value = '';
		}
	};

	const handleAvatarUpdate = async () => {
		if (!avatarFile) {
			showToast('Bạn chưa chọn ảnh mới.', 'warning');
			return;
		}

		setIsSaving(true);

		const formDataUpload = new FormData();
		formDataUpload.append('image', avatarFile);
		formDataUpload.append('uploadType', 'user_avatar');

		const userId = currentUser.id;
		if (userId) {
			formDataUpload.append('userId', userId);
		}

		try {
			const response = await fetch(`${apiUrl}/upload`, {
				method: 'POST',
				headers: {
					Authorization: `Bearer ${token}`,
				},
				body: formDataUpload,
			});

			const data = await response.json();

			if (!response.ok) throw new Error(data.error || 'Tải ảnh thất bại.');

			const newAvatarUrl = data.imageUrl;

			if (newAvatarUrl) {
				await updateAvatar(newAvatarUrl);
				showToast('Cập nhật avatar thành công!', 'success');
				setAvatarFile(null);
				setAvatarPreview(newAvatarUrl);
			} else {
				throw new Error('Không nhận được URL từ server.');
			}
		} catch (error) {
			console.error('Lỗi khi cập nhật avatar:', error);
			const errorMessage = error instanceof Error ? error.message : String(error);
			showToast(`Lỗi cập nhật avatar: ${errorMessage}`, 'error');
			setAvatarPreview(currentUser.avatarUrl);
			setAvatarFile(null);
		} finally {
			setIsSaving(false);
		}
	};

	const handleLogout = async () => {
		await logout();
		navigate('/login');
	};

	const levelColor = getLevelColor(currentUser.level);
	const levelTextColor = getTextColorForBackground(levelColor);
	const isNeonActive = currentUser.level >= 8;
	const isProfileChanged =
		formData.fullName !== (currentUser.fullName || '') ||
		formData.phone !== (currentUser.phone || '');
	const hasAvatarChanged = avatarFile !== null;
	const equivalentLevelTextOnBadge = getEquivalentLevelTitle(currentUser.level);

	const resolvedAvatarSrc = avatarPreview
		? avatarPreview.startsWith('data:')
			? avatarPreview
			: getAvatarSrc(avatarPreview)
		: getAvatarSrc(currentUser.avatarUrl);

	return (
		<div className="profile-page-container">
			<ProfileSideBar activeTab={activeTab} onLogout={handleLogout} />

			<div className="profile-content">
				{activeTab === 'info' && (
					<motion.div
						className="profile-info-stack"
						initial={{ opacity: 0, y: 12 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.3, ease: MOTION_EASING }}
					>
						<div className="profile-page-header">
							<div>
								<h1>Thông Tin Hồ Sơ</h1>
								<p className="profile-page-subtitle">
									Quản lý ảnh đại diện, hệ thống cảnh giới và thông tin cá nhân
									của bạn.
								</p>
							</div>
						</div>

						<div
							className="profile-info-card profile-hero-card"
							style={{ '--level-color': levelColor } as React.CSSProperties}
						>
							<div className="profile-hero-banner" aria-hidden="true" />

							<div className="profile-hero-body">
								<div className="profile-hero-main">
									<div
										className={`profile-avatar-frame ${isNeonActive ? 'is-neon' : ''}`}
									>
										<img
											src={resolvedAvatarSrc}
											alt="Ảnh đại diện"
											className="profile-avatar-img"
										/>
										<button
											type="button"
											className="profile-avatar-camera-btn"
											onClick={() => fileInputRef.current?.click()}
											disabled={isSaving}
											title="Thay đổi ảnh đại diện"
											aria-label="Thay đổi ảnh đại diện"
										>
											<Camera size={16} />
										</button>
									</div>

									<div className="profile-hero-identity">
										<div className="profile-hero-name-row">
											<h2 className="profile-hero-name">
												{currentUser.fullName || 'Độc giả StoryVerse'}
											</h2>
											<span
												className="profile-hero-rank-chip"
												style={{
													backgroundColor: levelColor,
													color: levelTextColor,
												}}
											>
												{equivalentLevelTextOnBadge}
											</span>
										</div>
										<p className="profile-hero-email">
											<Mail size={14} /> {currentUser.email}
										</p>

										<div className="profile-avatar-actions">
											<input
												type="file"
												accept="image/*"
												ref={fileInputRef}
												onChange={handleAvatarChange}
												style={{ display: 'none' }}
											/>
											<button
												type="button"
												className="change-avatar-btn"
												onClick={() => fileInputRef.current?.click()}
												disabled={isSaving}
											>
												<Upload size={15} />{' '}
												{avatarFile ? 'Chọn ảnh khác' : 'Thay đổi ảnh'}
											</button>
											{avatarFile && (
												<>
													<button
														type="button"
														className="save-btn profile-btn-inline"
														onClick={handleAvatarUpdate}
														disabled={isSaving || !hasAvatarChanged}
													>
														{isSaving ? (
															<Loader2
																size={15}
																className="profile-spin"
															/>
														) : (
															<Save size={15} />
														)}
														{isSaving
															? 'Đang tải lên...'
															: 'Lưu ảnh mới'}
													</button>
													<button
														type="button"
														className="cancel-btn profile-btn-inline"
														onClick={handleCancelAvatarPreview}
														disabled={isSaving}
													>
														<X size={15} /> Hủy
													</button>
												</>
											)}
										</div>
									</div>
								</div>

								<div className="profile-hero-stats">
									<div className="profile-stat-item">
										<span className="profile-stat-icon is-level">
											<Award size={18} />
										</span>
										<div className="profile-stat-text">
											<span className="profile-stat-label">Cấp độ</span>
											<strong className="profile-stat-value">
												Cấp {currentUser.level}
											</strong>
										</div>
									</div>

									<div className="profile-stat-item">
										<span className="profile-stat-icon is-coin">
											<Coins size={18} />
										</span>
										<div className="profile-stat-text">
											<span className="profile-stat-label">Số dư Xu</span>
											<strong className="profile-stat-value">
												{(currentUser.coinBalance ?? 0).toLocaleString(
													'vi-VN',
												)}{' '}
												Xu
											</strong>
										</div>
									</div>

									<div className="profile-stat-item">
										<span className="profile-stat-icon is-streak">
											<Calendar size={18} />
										</span>
										<div className="profile-stat-text">
											<span className="profile-stat-label">Điểm danh</span>
											<strong className="profile-stat-value">
												{currentUser.consecutiveLoginDays ?? 0} ngày
											</strong>
										</div>
									</div>
								</div>
							</div>
						</div>

						<div className="profile-info-card level-exp-card">
							<div className="profile-card-heading">
								<div className="profile-card-heading-left">
									<span className="profile-card-icon">
										<Trophy size={19} />
									</span>
									<div>
										<h3>Cấp Độ & Kinh Nghiệm</h3>
										<p className="profile-card-desc">
											Theo dõi tiến trình thăng cấp và khám phá các bậc sức
											mạnh.
										</p>
									</div>
								</div>
								<span className="profile-active-system-pill">
									<Sparkles size={13} /> {selectedSystemKey}
								</span>
							</div>

							<div className="level-showcase-box">
								<div className="level-display">
									<span
										className={`level-badge-wrapper ${isNeonActive ? 'neon-active' : ''}`}
										style={
											{
												'--progress-bar-color': levelColor,
												'--level-color': levelColor,
											} as React.CSSProperties
										}
									>
										<span
											className="level-badge"
											style={{
												backgroundColor: levelColor,
												color: levelTextColor,
											}}
										>
											{equivalentLevelTextOnBadge}
										</span>
									</span>
								</div>

								<div className="level-progress-summary">
									<div className="level-progress-top">
										<span className="level-current-tag">
											Cấp {currentUser.level}
										</span>
										<span className="level-next-target">
											{nextTierInfo ? (
												<>
													Bậc tiếp theo:{' '}
													<strong>{nextTierInfo.title}</strong> (Cấp{' '}
													{nextTierInfo.minLevel})
												</>
											) : (
												<strong>Đã đạt bậc tối thượng!</strong>
											)}
										</span>
									</div>

									<div
										className="exp-progress-bar-container"
										style={
											{
												'--progress-bar-color': levelColor,
											} as React.CSSProperties
										}
									>
										<div
											className="exp-progress-bar-fill"
											style={{ width: `${expProgress}%` }}
										></div>
									</div>

									<div className="exp-text">
										<span className="exp-percent-value">
											{expProgress.toFixed(2)}% EXP
										</span>
										<span className="exp-remaining-value">
											Còn {(100 - expProgress).toFixed(2)}% để lên Cấp{' '}
											{currentUser.level + 1}
										</span>
									</div>
								</div>
							</div>

							<React.Suspense
								fallback={
									<div className="profile-suspense-loading">
										Đang tải hệ thống cấp bậc...
									</div>
								}
							>
								<LevelSystemSelector
									currentUserLevel={currentUser.level}
									currentSystemKey={selectedSystemKey}
									onSystemChange={handleLevelSystemChange}
									currentLevelColor={levelColor}
								/>
							</React.Suspense>
						</div>

						<form onSubmit={handleSave}>
							<div className="profile-info-card">
								<div className="profile-card-heading">
									<div className="profile-card-heading-left">
										<span className="profile-card-icon">
											<UserIcon size={19} />
										</span>
										<div>
											<h3>Thông Tin Cá Nhân</h3>
											<p className="profile-card-desc">
												Cập nhật họ tên và số điện thoại liên hệ của bạn.
											</p>
										</div>
									</div>
								</div>

								<div className="profile-form-grid">
									<div className="form-group profile-form-full">
										<label htmlFor="profile-email">
											<Mail size={14} /> Email
											<span className="profile-field-readonly">
												<Lock size={11} /> Cố định
											</span>
										</label>
										<input
											id="profile-email"
											type="text"
											value={currentUser.email}
											disabled
										/>
									</div>

									<div className="form-group">
										<label htmlFor="profile-fullname">
											<UserIcon size={14} /> Họ tên
										</label>
										<input
											id="profile-fullname"
											type="text"
											name="fullName"
											value={formData.fullName}
											onChange={handleChange}
											placeholder="Nhập họ và tên của bạn"
											required
										/>
									</div>

									<div className="form-group">
										<label htmlFor="profile-phone">
											<Phone size={14} /> Số điện thoại
										</label>
										<input
											id="profile-phone"
											type="tel"
											name="phone"
											value={formData.phone}
											onChange={handleChange}
											placeholder="Nhập số điện thoại"
											required
										/>
									</div>
								</div>

								<div className="profile-actions">
									<button
										type="submit"
										className="save-btn profile-btn-inline"
										disabled={isSaving || !isProfileChanged}
									>
										{isSaving ? (
											<Loader2 size={16} className="profile-spin" />
										) : (
											<Save size={16} />
										)}
										{isSaving ? 'Đang lưu...' : 'Lưu Thông Tin'}
									</button>
									{isProfileChanged && (
										<button
											type="button"
											className="cancel-btn profile-btn-inline"
											onClick={() =>
												setFormData({
													fullName: currentUser.fullName || '',
													phone: currentUser.phone || '',
												})
											}
											disabled={isSaving}
										>
											<X size={16} /> Hủy
										</button>
									)}
								</div>
							</div>
						</form>
					</motion.div>
				)}

				{activeTab === 'addresses' && <AddressManagementPage />}
				{activeTab === 'history' && <TransactionHistory />}
				{activeTab === 'my-library' && <MyLibraryPage />}
				{activeTab === 'password' && <ChangePasswordTab />}
			</div>
		</div>
	);
};

export default ProfilePage;
