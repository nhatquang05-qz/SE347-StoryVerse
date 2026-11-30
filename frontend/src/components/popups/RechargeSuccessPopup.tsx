import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import SystemPopupShell from './SystemPopupShell';

interface RechargeSuccessPopupProps {
	isOpen: boolean;
	onClose: () => void;
	amount: number;
	newBalance: number;
}

const RechargeSuccessPopup: React.FC<RechargeSuccessPopupProps> = ({
	isOpen,
	onClose,
	amount,
	newBalance,
}) => {
	const formatCoins = (coins: number) => new Intl.NumberFormat('vi-VN').format(coins);

	return (
		<SystemPopupShell
			isOpen={isOpen}
			onClose={onClose}
			tone="success"
			icon={<CheckCircle2 size={22} />}
			title="Nạp Xu thành công"
			actions={
				<button type="button" className="sp-btn sp-btn--primary" onClick={onClose}>
					Hoàn tất
				</button>
			}
		>
			<p>
				Bạn đã nhận được <strong>+{formatCoins(amount)} Xu</strong> vào tài khoản.
			</p>
			<p>
				Số dư mới: <strong>{formatCoins(newBalance)} Xu</strong>.
			</p>
		</SystemPopupShell>
	);
};

export default RechargeSuccessPopup;
