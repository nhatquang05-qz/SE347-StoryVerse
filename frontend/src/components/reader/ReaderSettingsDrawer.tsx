import React from 'react';
import {
	X,
	ScrollText,
	BookOpen,
	Sun,
	Eye,
	Play,
	Pause,
	Maximize2,
	MessageSquareQuote,
	RotateCcw,
} from 'lucide-react';
import {
	DEFAULT_READER_SETTINGS,
	type EyeFilterPreset,
	type ReaderSettings,
} from '../../utils/readerSettings';

interface ReaderSettingsDrawerProps {
	isOpen: boolean;
	onClose: () => void;
	settings: ReaderSettings;
	onChange: (next: ReaderSettings) => void;
	isAutoScrolling: boolean;
	onToggleAutoScroll: () => void;
	isZenMode: boolean;
	onToggleZenMode: () => void;
}

const EYE_PRESETS: { id: EyeFilterPreset; label: string; swatch: string }[] = [
	{ id: 'none', label: 'Mặc định', swatch: '#ffffff' },
	{ id: 'warm', label: 'Ánh sáng ấm', swatch: '#fff4df' },
	{ id: 'sepia', label: 'Giấy cổ điển', swatch: '#f3e5c8' },
	{ id: 'night', label: 'Dịu mắt đêm', swatch: '#2a303c' },
];

const ReaderSettingsDrawer: React.FC<ReaderSettingsDrawerProps> = ({
	isOpen,
	onClose,
	settings,
	onChange,
	isAutoScrolling,
	onToggleAutoScroll,
	isZenMode,
	onToggleZenMode,
}) => {
	if (!isOpen) return null;

	const updateField = <K extends keyof ReaderSettings>(key: K, value: ReaderSettings[K]) => {
		onChange({ ...settings, [key]: value });
	};

	return (
		<div className="reader-drawer-backdrop" onClick={onClose}>
			<aside
				className="reader-drawer-panel"
				onClick={(e) => e.stopPropagation()}
				aria-label="Cài đặt đọc truyện"
			>
				<div className="reader-drawer-header">
					<h3>Cài đặt trải nghiệm đọc</h3>
					<button
						type="button"
						className="reader-drawer-close"
						onClick={onClose}
						title="Đóng"
					>
						<X size={18} />
					</button>
				</div>

				<div className="reader-drawer-body">
					{/* Chế độ đọc */}
					<div className="reader-setting-block">
						<span className="reader-setting-label">Chế độ đọc</span>
						<div className="reader-segmented-grid">
							<button
								type="button"
								className={`reader-option-card ${settings.readingMode === 'vertical' ? 'is-active' : ''}`}
								onClick={() => updateField('readingMode', 'vertical')}
							>
								<ScrollText size={18} />
								<span>Cuộn dọc (Webtoon)</span>
							</button>
							<button
								type="button"
								className={`reader-option-card ${settings.readingMode === 'paged' ? 'is-active' : ''}`}
								onClick={() => updateField('readingMode', 'paged')}
							>
								<BookOpen size={18} />
								<span>Lật từng trang</span>
							</button>
						</div>
						{settings.readingMode === 'paged' && (
							<p className="reader-setting-hint">
								Mẹo: Nhấn phím mũi tên ← / → hoặc chạm mép trái/phải ảnh để chuyển
								trang nhanh.
							</p>
						)}
					</div>

					{/* Tự động cuộn */}
					{settings.readingMode === 'vertical' && (
						<div className="reader-setting-block">
							<div className="reader-setting-row">
								<span className="reader-setting-label">Tự động cuộn (Auto-scroll)</span>
								<button
									type="button"
									className={`reader-pill-toggle ${isAutoScrolling ? 'is-on' : ''}`}
									onClick={onToggleAutoScroll}
								>
									{isAutoScrolling ? <Pause size={14} /> : <Play size={14} />}
									<span>{isAutoScrolling ? 'Đang cuộn' : 'Bật cuộn'}</span>
								</button>
							</div>
							<div className="reader-slider-row">
								<span>Tốc độ: {Number(settings.autoScrollSpeed.toFixed(2))}x</span>
								<input
									type="range"
									min={0.25}
									max={5}
									step={0.25}
									value={settings.autoScrollSpeed}
									onChange={(e) =>
										updateField('autoScrollSpeed', Number(e.target.value))
									}
								/>
							</div>
						</div>
					)}

					{/* Bộ lọc bảo vệ mắt */}
					<div className="reader-setting-block">
						<span className="reader-setting-label">
							<Eye size={14} /> Bộ lọc bảo vệ mắt
						</span>
						<div className="reader-eye-presets">
							{EYE_PRESETS.map((preset) => (
								<button
									key={preset.id}
									type="button"
									className={`reader-eye-chip ${settings.eyeFilter === preset.id ? 'is-active' : ''}`}
									onClick={() => updateField('eyeFilter', preset.id)}
								>
									<span
										className="reader-eye-swatch"
										style={{ backgroundColor: preset.swatch }}
									/>
									<span>{preset.label}</span>
								</button>
							))}
						</div>
					</div>

					{/* Độ sáng & Khổ ảnh */}
					<div className="reader-setting-block">
						<div className="reader-slider-row">
							<span className="reader-setting-label">
								<Sun size={14} /> Độ sáng: {settings.brightness}%
							</span>
							<input
								type="range"
								min={60}
								max={115}
								step={5}
								value={settings.brightness}
								onChange={(e) => updateField('brightness', Number(e.target.value))}
							/>
						</div>

						<div className="reader-slider-row">
							<span className="reader-setting-label">
								Độ rộng khung truyện: {settings.imageWidthPercent}%
							</span>
							<input
								type="range"
								min={60}
								max={100}
								step={5}
								value={settings.imageWidthPercent}
								onChange={(e) =>
									updateField('imageWidthPercent', Number(e.target.value))
								}
							/>
						</div>
					</div>

					{/* Tiện ích nhanh */}
					<div className="reader-setting-block">
						<span className="reader-setting-label">Tiện ích nâng cao</span>
						<div className="reader-switch-list">
							<button
								type="button"
								className={`reader-switch-item ${settings.danmakuEnabled ? 'is-active' : ''}`}
								onClick={() =>
									updateField('danmakuEnabled', !settings.danmakuEnabled)
								}
							>
								<MessageSquareQuote size={16} />
								<span>Chữ chạy cảm xúc (Danmaku)</span>
								<strong>{settings.danmakuEnabled ? 'Bật' : 'Tắt'}</strong>
							</button>

							<button
								type="button"
								className={`reader-switch-item ${isZenMode ? 'is-active' : ''}`}
								onClick={onToggleZenMode}
							>
								<Maximize2 size={16} />
								<span>Chế độ tập trung (Zen Mode)</span>
								<strong>{isZenMode ? 'Bật' : 'Tắt'}</strong>
							</button>
						</div>
					</div>
				</div>

				<div className="reader-drawer-footer">
					<button
						type="button"
						className="reader-reset-btn"
						onClick={() => onChange(DEFAULT_READER_SETTINGS)}
					>
						<RotateCcw size={14} />
						<span>Khôi phục mặc định</span>
					</button>
				</div>
			</aside>
		</div>
	);
};

export default ReaderSettingsDrawer;
