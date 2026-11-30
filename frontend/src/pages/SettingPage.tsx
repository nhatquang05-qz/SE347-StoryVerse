import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
	ArrowLeft,
	Check,
	MousePointer2,
	Settings,
	Snowflake,
	Sparkles,
	Type,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useToast } from '../contexts/ToastContext';
import { useFont } from '../contexts/FontContext';
import { useSnowfall } from '../contexts/SnowfallContext';
import '../assets/styles/SettingPage.css';
import mikaelaPreview from '../assets/cursors/Mikaela_Hykuya.png';
import krulTepesPreview from '../assets/cursors/Krul_Tepes.png';
import enePreview from '../assets/cursors/Ene.png';
import YuichiroPreview from '../assets/cursors/Yuichiro.png';

const CURSOR_STORAGE_KEY = 'storyverse_custom_cursor_pack';
const MOTION_EASING = [0.22, 1, 0.36, 1] as const;

interface CursorPack {
	id: string;
	name: string;
	series: string;
	basePath: string;
	defaultFile: string;
	previewImage: string;
}

const CURSOR_FILE_NAMES: Record<string, string> = {
	default: 'Alternative.cur',
	pointer: 'link.cur',
	text: 'Escritura a Mano.cur',
	move: 'movec.cur',
	help: 'ayuda.cur',
	nwse: 'diagonal resize 1.cur',
	nesw: 'diagonal resize 2.cur',
	ew: 'horizontal.cur',
};

const CURSOR_PACKS: CursorPack[] = [
	{
		id: 'Mikaela',
		name: 'Mikaela Hyakuya',
		series: 'Owari no Seraph',
		basePath: '../../src/assets/cursors/Mikaela_Hykuya_Cursor',
		defaultFile: CURSOR_FILE_NAMES['default'],
		previewImage: mikaelaPreview,
	},
	{
		id: 'KrulTepes',
		name: 'Krul Tepes',
		series: 'Owari no Seraph',
		basePath: '../../src/assets/cursors/Krul_Tepes_Cursor',
		defaultFile: CURSOR_FILE_NAMES['default'],
		previewImage: krulTepesPreview,
	},
	{
		id: 'Ene',
		name: 'Ene',
		series: 'Kagerou Project',
		basePath: '../../src/assets/cursors/Ene_Cursor',
		defaultFile: CURSOR_FILE_NAMES['default'],
		previewImage: enePreview,
	},
	{
		id: 'YuichiroHyakuya',
		name: 'Yuichiro Hyakuya',
		series: 'Owari no Seraph',
		basePath: '../../src/assets/cursors/Yuichiro_Hyakuya_Cursor',
		defaultFile: CURSOR_FILE_NAMES['default'],
		previewImage: YuichiroPreview,
	},
];

const FONT_DESCRIPTIONS: Record<string, string> = {
	Inter: 'Hiện đại, sắc nét và dễ đọc cho mọi nội dung.',
	AnimeAceiCiel: 'Phong cách truyện tranh Nhật Bản cá tính, đã cân chỉnh tỉ lệ.',
	CaptainComic: 'Phong cách comic năng động, gọn gàng và cân đối.',
};

const applyCursorStyles = (packId: string) => {
	const selectedPack = CURSOR_PACKS.find((p) => p.id === packId);
	if (!selectedPack) return;
	const root = document.documentElement;
	Object.entries(CURSOR_FILE_NAMES).forEach(([key, fileName]) => {
		root.style.setProperty(
			`--cursor-path-${key}`,
			`url('${selectedPack.basePath}/${fileName}')`,
		);
	});
	root.style.setProperty('cursor', `var(--cursor-path-default), default`, 'important');
};

const SettingsPage: React.FC = () => {
	const { showToast } = useToast();
	const { selectedFont, selectFont, fontOptions } = useFont();
	const { isSnowfallEnabled, toggleSnowfall } = useSnowfall();

	const [selectedCursorPackId, setSelectedCursorPackId] = useState<string>(() => {
		const storedId = localStorage.getItem(CURSOR_STORAGE_KEY);
		return storedId && CURSOR_PACKS.find((p) => p.id === storedId)
			? storedId
			: CURSOR_PACKS[0].id;
	});

	useEffect(() => {
		applyCursorStyles(selectedCursorPackId);
		localStorage.setItem(CURSOR_STORAGE_KEY, selectedCursorPackId);
	}, [selectedCursorPackId]);

	const handleCursorPackSelect = (packId: string) => {
		setSelectedCursorPackId(packId);
		showToast(
			`Đã đổi bộ con trỏ mặc định sang ${CURSOR_PACKS.find((opt) => opt.id === packId)?.name}`,
			'success',
		);
	};

	const handleFontSelect = (fontId: string) => {
		selectFont(fontId);
		const fontName = fontOptions.find((f) => f.id === fontId)?.name || 'font';
		showToast(`Đã đổi font chữ thành ${fontName}`, 'success');
	};

	const handleSnowfallToggle = () => {
		toggleSnowfall();
		showToast(`Đã ${!isSnowfallEnabled ? 'bật' : 'tắt'} hiệu ứng tuyết rơi`, 'success');
	};

	return (
		<div className="settings-page-container">
			<motion.div
				className="settings-shell"
				initial={{ opacity: 0, y: 12 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.3, ease: MOTION_EASING }}
			>
				<div className="settings-top-bar">
					<Link to="/profile" className="settings-back-btn">
						<ArrowLeft size={16} /> Quay lại Hồ sơ
					</Link>
				</div>

				<header className="settings-hero">
					<div className="settings-hero-icon">
						<Settings size={24} />
					</div>
					<div>
						<h1 className="settings-page-title">Cài Đặt Giao Diện</h1>
						<p className="settings-page-subtitle">
							Cá nhân hóa hiệu ứng, font chữ và bộ con trỏ chuột theo phong cách của
							bạn.
						</p>
					</div>
				</header>

				<div className="settings-cards-stack">
					<section className="settings-card">
						<div className="settings-card-header">
							<span className="settings-card-icon is-effect">
								<Sparkles size={19} />
							</span>
							<div>
								<h2>Hiệu Ứng Hình Ảnh</h2>
								<p className="settings-card-desc">
									Bật hoặc tắt các hiệu ứng trang trí hiển thị trên toàn trang
									web.
								</p>
							</div>
						</div>

						<button
							type="button"
							role="switch"
							aria-checked={isSnowfallEnabled}
							className={`setting-toggle-option ${isSnowfallEnabled ? 'selected' : ''}`}
							onClick={handleSnowfallToggle}
						>
							<div className="setting-toggle-info">
								<span className="setting-toggle-icon">
									<Snowflake size={18} />
								</span>
								<div>
									<div className="setting-toggle-title">Hiệu ứng tuyết rơi</div>
									<div className="setting-toggle-desc">
										{isSnowfallEnabled
											? 'Đang bật hiệu ứng tuyết rơi nhẹ trên nền trang.'
											: 'Đang tắt để giữ giao diện tối giản.'}
									</div>
								</div>
							</div>

							<div className="setting-toggle-right">
								<span className="setting-toggle-status">
									{isSnowfallEnabled ? 'Đang bật' : 'Đang tắt'}
								</span>
								<div className="toggle-switch" aria-hidden="true">
									<div className="toggle-knob" />
								</div>
							</div>
						</button>
					</section>

					<section className="settings-card">
						<div className="settings-card-header">
							<span className="settings-card-icon is-font">
								<Type size={19} />
							</span>
							<div>
								<h2>Tùy Chỉnh Font Chữ</h2>
								<p className="settings-card-desc">
									Chọn font chữ hiển thị cho toàn bộ StoryVerse. Các font truyện
									tranh đã được cân chỉnh kích thước tương đồng với Inter.
								</p>
							</div>
						</div>

						<div className="font-pack-options">
							{fontOptions.map((font) => {
								const isSelected = selectedFont.id === font.id;
								return (
									<button
										key={font.id}
										type="button"
										className={`font-option ${isSelected ? 'selected' : ''}`}
										onClick={() => handleFontSelect(font.id)}
										aria-pressed={isSelected}
									>
										<div className="font-option-top">
											<span className="font-option-name">{font.name}</span>
											{isSelected ? (
												<span className="font-option-badge">
													<Check size={12} /> Đang dùng
												</span>
											) : (
												<span className="font-option-radio" />
											)}
										</div>

										<div
											className="font-option-preview-box"
											style={{ fontFamily: font.cssVariable }}
										>
											<p className="font-option-preview">StoryVerse</p>
											<p className="font-option-sample">
												Đọc truyện tranh mượt mà mỗi ngày · 0123456789
											</p>
										</div>

										<p className="font-option-desc">
											{FONT_DESCRIPTIONS[font.id] ||
												'Font chữ hiển thị cho giao diện.'}
										</p>
									</button>
								);
							})}
						</div>
					</section>

					<section className="settings-card">
						<div className="settings-card-header">
							<span className="settings-card-icon is-cursor">
								<MousePointer2 size={19} />
							</span>
							<div>
								<h2>Bộ Con Trỏ Chuột Anime</h2>
								<p className="settings-card-desc">
									Chọn bộ con trỏ chuột yêu thích để áp dụng ngay lập tức.
								</p>
							</div>
						</div>

						<div className="cursor-pack-options">
							{CURSOR_PACKS.map((pack) => {
								const isSelected = selectedCursorPackId === pack.id;
								return (
									<button
										key={pack.id}
										type="button"
										className={`cursor-option ${isSelected ? 'selected' : ''}`}
										onClick={() => handleCursorPackSelect(pack.id)}
										aria-pressed={isSelected}
									>
										{isSelected && (
											<span className="cursor-selected-check" aria-hidden="true">
												<Check size={13} />
											</span>
										)}
										<div className="cursor-option-thumb">
											<img
												src={pack.previewImage}
												alt={pack.name}
												className="cursor-option-image"
											/>
										</div>
										<p className="cursor-option-name">{pack.name}</p>
										<span className="cursor-option-series">{pack.series}</span>
									</button>
								);
							})}
						</div>
					</section>
				</div>
			</motion.div>
		</div>
	);
};

export default SettingsPage;
