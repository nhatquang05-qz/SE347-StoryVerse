import React, { useState } from 'react';
import { X, StickyNote, Trash2, Navigation, Plus, Lock } from 'lucide-react';
import { type ReadingNote } from '../../utils/readerApi';

interface ReaderNotesDrawerProps {
	isOpen: boolean;
	onClose: () => void;
	isAuthenticated: boolean;
	onRequestLogin: () => void;
	currentPage: number;
	chapterNumber: string | number;
	notes: ReadingNote[];
	isLoading: boolean;
	onAddNote: (pageNumber: number, content: string) => Promise<void>;
	onDeleteNote: (noteId: number) => Promise<void>;
	onJumpToPage: (pageNumber: number) => void;
}

const ReaderNotesDrawer: React.FC<ReaderNotesDrawerProps> = ({
	isOpen,
	onClose,
	isAuthenticated,
	onRequestLogin,
	currentPage,
	chapterNumber,
	notes,
	isLoading,
	onAddNote,
	onDeleteNote,
	onJumpToPage,
}) => {
	const [draft, setDraft] = useState('');
	const [isSaving, setIsSaving] = useState(false);

	if (!isOpen) return null;

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		const trimmed = draft.trim();
		if (!trimmed || isSaving) return;

		setIsSaving(true);
		try {
			await onAddNote(currentPage, trimmed);
			setDraft('');
		} finally {
			setIsSaving(false);
		}
	};

	return (
		<div className="reader-drawer-backdrop" onClick={onClose}>
			<aside
				className="reader-drawer-panel"
				onClick={(e) => e.stopPropagation()}
				aria-label="Ghi chú trang đọc"
			>
				<div className="reader-drawer-header">
					<h3>
						<StickyNote size={18} /> Ghi chú Chương {chapterNumber}
					</h3>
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
					{!isAuthenticated ? (
						<div className="reader-notes-login">
							<Lock size={22} />
							<p>Đăng nhập để lưu ghi chú & khoảnh khắc yêu thích của riêng bạn.</p>
							<button
								type="button"
								className="reader-party-primary-btn"
								onClick={onRequestLogin}
							>
								Đăng nhập ngay
							</button>
						</div>
					) : (
						<>
							<form className="reader-note-form" onSubmit={handleSubmit}>
								<div className="reader-note-form-head">
									<span>Ghim vào Trang {currentPage}</span>
									<small>{draft.length}/500</small>
								</div>
								<textarea
									rows={3}
									maxLength={500}
									placeholder="Ghi lại chi tiết hay, giả thuyết cốt truyện hoặc thoại tâm đắc ở trang này..."
									value={draft}
									onChange={(e) => setDraft(e.target.value)}
									disabled={isSaving}
								/>
								<button
									type="submit"
									className="reader-party-primary-btn"
									disabled={!draft.trim() || isSaving}
								>
									<Plus size={16} />
									<span>{isSaving ? 'Đang lưu...' : `Lưu ghi chú Trang ${currentPage}`}</span>
								</button>
							</form>

							<div className="reader-notes-list">
								{isLoading ? (
									<p className="reader-notes-empty">Đang tải ghi chú...</p>
								) : notes.length === 0 ? (
									<p className="reader-notes-empty">
										Chưa có ghi chú nào trong chương này.
									</p>
								) : (
									notes.map((item) => (
										<div key={item.id} className="reader-note-card">
											<div className="reader-note-card-top">
												<button
													type="button"
													className="reader-note-page-jump"
													onClick={() => {
														onJumpToPage(item.pageNumber);
														onClose();
													}}
													title={`Nhảy tới Trang ${item.pageNumber}`}
												>
													<Navigation size={12} />
													<span>Trang {item.pageNumber}</span>
												</button>
												<button
													type="button"
													className="reader-note-delete"
													onClick={() => void onDeleteNote(item.id)}
													title="Xoá ghi chú"
												>
													<Trash2 size={14} />
												</button>
											</div>
											<p className="reader-note-text">{item.note}</p>
										</div>
									))
								)}
							</div>
						</>
					)}
				</div>
			</aside>
		</div>
	);
};

export default ReaderNotesDrawer;
