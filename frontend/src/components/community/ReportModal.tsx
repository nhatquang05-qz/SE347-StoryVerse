import React, { useEffect, useId, useRef, useState } from 'react';
import { Flag, X } from 'lucide-react';
import '../../assets/styles/ReportModal.css';

const TARGET_LABELS = {
	post: 'bài viết',
	comment: 'bình luận',
	chat_message: 'tin nhắn',
} as const;

const REPORT_REASONS = ['Spam', 'Nội dung phản cảm', 'Quấy rối', 'Thông tin sai lệch', 'Khác'];

interface ReportModalProps {
	isOpen: boolean;
	targetType: keyof typeof TARGET_LABELS | undefined;
	reason: string;
	setReason: (value: string) => void;
	onClose: () => void;
	onSubmit: () => Promise<void>;
}

const ReportModal: React.FC<ReportModalProps> = ({
	isOpen,
	targetType,
	reason,
	setReason,
	onClose,
	onSubmit,
}) => {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const titleId = useId();
	const descriptionId = useId();
	const reasonGroup = useId();
	const [isSubmitting, setIsSubmitting] = useState(false);
	const canSubmit = Boolean(targetType) && REPORT_REASONS.includes(reason);
	const targetLabel = targetType ? TARGET_LABELS[targetType] : 'nội dung';

	useEffect(() => {
		const dialog = dialogRef.current;
		if (isOpen && dialog && !dialog.open) dialog.showModal();

		return () => {
			if (dialog?.open) dialog.close();
		};
	}, [isOpen]);

	if (!isOpen) return null;

	const close = () => {
		if (!isSubmitting) onClose();
	};

	const submit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (!canSubmit || isSubmitting) return;

		setIsSubmitting(true);
		try {
			await onSubmit();
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<dialog
			ref={dialogRef}
			className="report-dialog"
			aria-labelledby={titleId}
			aria-describedby={descriptionId}
			onCancel={(event) => {
				event.preventDefault();
				close();
			}}
			onClick={(event) => {
				if (event.target === event.currentTarget) close();
			}}
		>
			<form className="report-dialog__form" onSubmit={submit} aria-busy={isSubmitting}>
				<header className="report-dialog__header">
					<span className="report-dialog__icon" aria-hidden="true">
						<Flag size={20} />
					</span>
					<div>
						<h2 id={titleId}>Báo cáo {targetLabel}</h2>
						<p id={descriptionId}>Chọn lý do để đội ngũ kiểm duyệt xem xét.</p>
					</div>
					<button
						type="button"
						className="report-dialog__close"
						aria-label="Đóng hộp báo cáo"
						onClick={close}
						disabled={isSubmitting}
					>
						<X size={20} />
					</button>
				</header>

				<fieldset className="report-dialog__options" disabled={isSubmitting}>
					<legend>Lý do báo cáo</legend>
					{REPORT_REASONS.map((option) => (
						<label key={option} className="report-dialog__option">
							<input
								type="radio"
								name={reasonGroup}
								value={option}
								checked={reason === option}
								onChange={() => setReason(option)}
								required
							/>
							<span>{option}</span>
						</label>
					))}
				</fieldset>

				<footer className="report-dialog__actions">
					<button type="button" onClick={close} disabled={isSubmitting}>
						Hủy
					</button>
					<button
						type="submit"
						className="report-dialog__submit"
						disabled={!canSubmit || isSubmitting}
					>
						{isSubmitting ? 'Đang gửi…' : 'Gửi báo cáo'}
					</button>
				</footer>
			</form>
		</dialog>
	);
};

export default ReportModal;
