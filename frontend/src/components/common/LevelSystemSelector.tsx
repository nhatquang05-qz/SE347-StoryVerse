import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
	Award,
	Check,
	CheckCircle2,
	Crown,
	Flame,
	Gamepad2,
	Lock,
	Orbit,
	Shield,
	Sparkles,
	Star,
	TrendingUp,
	Wand2,
	X,
	Zap,
} from 'lucide-react';
import {
	LEVEL_SYSTEMS,
	getEquivalentLevelTitle as getEquivalentLevelTitleUtil,
	getLevelColor,
	getTextColorForBackground,
} from '../../utils/authUtils';
import '../../assets/styles/LevelSystemSelector.css';

interface LevelSelectorProps {
	currentUserLevel: number;
	currentSystemKey: string;
	onSystemChange: (newSystemKey: string) => void;
	currentLevelColor: string;
}

const SYSTEM_ICON_MAP: Record<string, React.ReactNode> = {
	'Bình Thường': <Shield size={16} />,
	'Tu Tiên': <Sparkles size={16} />,
	Game: <Gamepad2 size={16} />,
	'Ma Vương': <Flame size={16} />,
	'Pháp Sư': <Wand2 size={16} />,
	'Tinh Không': <Orbit size={16} />,
};

const MOTION_EASING = [0.22, 1, 0.36, 1] as const;

const LevelSystemSelector: React.FC<LevelSelectorProps> = ({
	currentUserLevel,
	currentSystemKey,
	onSystemChange,
	currentLevelColor,
}) => {
	const [selectedPreviewKey, setSelectedPreviewKey] = useState(currentSystemKey);

	useEffect(() => {
		setSelectedPreviewKey(currentSystemKey);
	}, [currentSystemKey]);

	const previewSystem = useMemo(
		() => LEVEL_SYSTEMS.find((s) => s.key === selectedPreviewKey) || LEVEL_SYSTEMS[0],
		[selectedPreviewKey],
	);

	const previewEquivalentLevel = useMemo(
		() => getEquivalentLevelTitleUtil(currentUserLevel, previewSystem.key),
		[currentUserLevel, previewSystem.key],
	);

	const currentTierIndex = useMemo(() => {
		let matched = 0;
		for (let i = previewSystem.minLevels.length - 1; i >= 0; i--) {
			if (currentUserLevel >= previewSystem.minLevels[i]) {
				matched = i;
				break;
			}
		}
		return matched;
	}, [currentUserLevel, previewSystem]);

	const tiers = useMemo(() => {
		const total = previewSystem.levels.length;
		return previewSystem.levels.map((title, index) => {
			const minLevel = previewSystem.minLevels[index] ?? 0;
			const nextMinLevel = previewSystem.minLevels[index + 1];
			let levelRangeLabel = `Cấp ${minLevel}+`;
			if (typeof nextMinLevel === 'number') {
				levelRangeLabel =
					nextMinLevel - 1 <= minLevel
						? `Cấp ${minLevel}`
						: `Cấp ${minLevel} – ${nextMinLevel - 1}`;
			}

			const tierColor = getLevelColor(minLevel);
			const tierTextColor = getTextColorForBackground(tierColor);
			const isCurrent = index === currentTierIndex;
			const isUnlocked = index < currentTierIndex;
			const isLocked = index > currentTierIndex;
			const levelsNeeded = Math.max(0, minLevel - currentUserLevel);

			let prestige: 'apex' | 'legend' | 'high' | null = null;
			if (index === total - 1) {
				prestige = 'apex';
			} else if (total >= 5 && index === total - 2) {
				prestige = 'legend';
			} else if (total >= 7 && index === total - 3) {
				prestige = 'high';
			}

			const powerPercent = Math.round(((index + 1) / total) * 100);

			return {
				index,
				tierNumber: index + 1,
				title,
				minLevel,
				levelRangeLabel,
				tierColor,
				tierTextColor,
				isCurrent,
				isUnlocked,
				isLocked,
				levelsNeeded,
				prestige,
				powerPercent,
			};
		});
	}, [previewSystem, currentTierIndex, currentUserLevel]);

	const hasPendingChanges = selectedPreviewKey !== currentSystemKey;

	const handleSaveClick = () => {
		if (hasPendingChanges) {
			onSystemChange(selectedPreviewKey);
		}
	};

	const handleCancelClick = () => {
		setSelectedPreviewKey(currentSystemKey);
	};

	return (
		<div className="lss-wrapper">
			<div className="lss-header-row">
				<div className="lss-title-group">
					<h4 className="lss-section-title">Chọn Hệ Thống Cảnh Giới</h4>
					<p className="lss-section-subtitle">
						Chọn một hệ thống để xem toàn bộ bậc cấp độ từ thấp đến cao và áp dụng cho
						hồ sơ của bạn.
					</p>
				</div>
			</div>

			<div className="lss-system-tabs" role="tablist" aria-label="Hệ thống cấp bậc">
				{LEVEL_SYSTEMS.map((system) => {
					const isSelected = system.key === selectedPreviewKey;
					const isActiveSaved = system.key === currentSystemKey;
					return (
						<button
							key={system.key}
							type="button"
							role="tab"
							aria-selected={isSelected}
							className={`lss-system-pill ${isSelected ? 'is-selected' : ''} ${
								isActiveSaved ? 'is-saved' : ''
							}`}
							style={
								isSelected
									? ({ '--lss-accent': currentLevelColor } as React.CSSProperties)
									: undefined
							}
							onClick={() => setSelectedPreviewKey(system.key)}
						>
							<span className="lss-pill-icon">
								{SYSTEM_ICON_MAP[system.key] || <Award size={16} />}
							</span>
							<span className="lss-pill-name">{system.name}</span>
							{isActiveSaved && (
								<span className="lss-saved-dot" title="Hệ thống đang áp dụng" />
							)}
						</button>
					);
				})}
			</div>

			<AnimatePresence mode="wait">
				<motion.div
					key={previewSystem.key}
					className="lss-preview-panel"
					initial={{ opacity: 0, y: 8 }}
					animate={{ opacity: 1, y: 0 }}
					exit={{ opacity: 0, y: -6 }}
					transition={{ duration: 0.22, ease: MOTION_EASING }}
				>
					<div className="lss-preview-summary">
						<div className="lss-preview-meta">
							<div className="lss-preview-title-line">
								<span className="lss-preview-icon">
									{SYSTEM_ICON_MAP[previewSystem.key] || <Award size={18} />}
								</span>
								<span className="lss-preview-name">{previewSystem.name}</span>
								{!hasPendingChanges ? (
									<span className="lss-status-chip is-active">
										<CheckCircle2 size={13} /> Đang áp dụng
									</span>
								) : (
									<span className="lss-status-chip is-preview">
										Đang xem trước
									</span>
								)}
							</div>
							<p className="lss-preview-desc">{previewSystem.description}</p>
							<div className="lss-equivalent-row">
								<span className="lss-equivalent-label">Danh hiệu của bạn:</span>
								<span
									className="lss-equivalent-pill"
									style={{
										backgroundColor: currentLevelColor,
										color: getTextColorForBackground(currentLevelColor),
									}}
								>
									{previewEquivalentLevel}
								</span>
								<span className="lss-equivalent-rank">
									Bậc {currentTierIndex + 1}/{tiers.length}
								</span>
							</div>
						</div>

						{hasPendingChanges && (
							<div className="lss-apply-actions">
								<button
									type="button"
									className="lss-btn-apply"
									onClick={handleSaveClick}
								>
									<Check size={16} /> Áp dụng hệ thống
								</button>
								<button
									type="button"
									className="lss-btn-cancel"
									onClick={handleCancelClick}
								>
									<X size={16} /> Hủy
								</button>
							</div>
						)}
					</div>

					<div className="lss-ladder-header">
						<span className="lss-ladder-title">
							<TrendingUp size={15} /> Bảng cấp bậc ({tiers.length} bậc)
						</span>
						<span className="lss-ladder-hint">
							Sắp xếp từ thấp → cao (càng lên cao càng xịn)
						</span>
					</div>

					<div className="lss-tier-grid">
						{tiers.map((tier) => (
							<div
								key={`${previewSystem.key}-${tier.tierNumber}`}
								className={`lss-tier-card ${
									tier.isCurrent
										? 'is-current'
										: tier.isUnlocked
											? 'is-unlocked'
											: 'is-locked'
								} ${tier.prestige ? `prestige-${tier.prestige}` : ''}`}
								style={
									{
										'--tier-color': tier.tierColor,
										'--tier-text': tier.tierTextColor,
									} as React.CSSProperties
								}
							>
								<div className="lss-tier-top">
									<span className="lss-tier-order">
										<span className="lss-tier-dot" />
										Bậc {tier.tierNumber}
									</span>
									{tier.prestige === 'apex' && (
										<span className="lss-prestige-tag is-apex">
											<Crown size={11} /> Đỉnh cao
										</span>
									)}
									{tier.prestige === 'legend' && (
										<span className="lss-prestige-tag is-legend">
											<Star size={11} /> Huyền thoại
										</span>
									)}
									{tier.prestige === 'high' && (
										<span className="lss-prestige-tag is-high">
											<Zap size={11} /> Cao cấp
										</span>
									)}
								</div>

								<div className="lss-tier-name">{tier.title}</div>

								<div className="lss-tier-footer">
									<span className="lss-tier-req">{tier.levelRangeLabel}</span>
									{tier.isCurrent ? (
										<span className="lss-tier-state state-current">
											Hiện tại
										</span>
									) : tier.isUnlocked ? (
										<span className="lss-tier-state state-unlocked">
											<Check size={12} /> Đã đạt
										</span>
									) : (
										<span className="lss-tier-state state-locked">
											<Lock size={11} /> +{tier.levelsNeeded} cấp
										</span>
									)}
								</div>

								<div className="lss-power-track" aria-hidden="true">
									<div
										className="lss-power-fill"
										style={{ width: `${tier.powerPercent}%` }}
									/>
								</div>
							</div>
						))}
					</div>
				</motion.div>
			</AnimatePresence>
		</div>
	);
};

export default LevelSystemSelector;
