import React from 'react';
import { Award } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import SystemPopupShell from './SystemPopupShell';

interface LevelUpPopupProps {
	isOpen: boolean;
	onClose: () => void;
	newLevel: number;
	levelTitle: string;
}

const LevelUpPopup: React.FC<LevelUpPopupProps> = ({ isOpen, onClose, newLevel, levelTitle }) => {
	const { getLevelColor } = useAuth();
	const levelColor = getLevelColor(newLevel);

	return (
		<SystemPopupShell
			isOpen={isOpen}
			onClose={onClose}
			tone="custom"
			icon={<Award size={22} />}
			iconStyle={{
				color: levelColor,
				backgroundColor: `color-mix(in srgb, ${levelColor} 14%, transparent)`,
			}}
			title="Chúc mừng lên cấp"
			actions={
				<button type="button" className="sp-btn sp-btn--primary" onClick={onClose}>
					Tuyệt vời
				</button>
			}
		>
			<p>Bạn vừa đạt đến cấp độ mới:</p>
			<span
				className="sp-level-pill"
				style={{
					color: levelColor,
					backgroundColor: `color-mix(in srgb, ${levelColor} 10%, transparent)`,
				}}
			>
				{levelTitle} · Cấp {newLevel}
			</span>
		</SystemPopupShell>
	);
};

export default LevelUpPopup;
