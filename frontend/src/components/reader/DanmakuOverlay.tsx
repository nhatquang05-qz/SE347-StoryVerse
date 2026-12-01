import React, { useState, useEffect, useMemo } from 'react';
import { SendHorizontal, Sparkles, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { type ChatMessageData } from '../common/Chat/ChatMessage';
import { isProfane } from '../../utils/profanityList';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
const TOKEN_STORAGE_KEY = 'storyverse_token';
const DANMAKU_TTL_MS = 5 * 60 * 1000;
const QUICK_REACTIONS = ['🔥 Quá cháy!', '😂 Cười xỉu', '😱 Plot twist!', '❤️ Đỉnh nóc', '😭 Cảm động'];

interface DanmakuOverlayProps {
	enabled: boolean;
	comicId: number;
	chapterId: number;
	currentPage: number;
	chapterMessages: ChatMessageData[];
	onMessagePosted?: (msg: ChatMessageData) => void;
}

const DanmakuOverlay: React.FC<DanmakuOverlayProps> = ({
	enabled,
	comicId,
	chapterId,
	currentPage,
	chapterMessages,
	onMessagePosted,
}) => {
	const { currentUser, openLoginRequest } = useAuth();
	const { showToast } = useToast();

	const [isComposerOpen, setIsComposerOpen] = useState(false);
	const [draft, setDraft] = useState('');
	const [isSending, setIsSending] = useState(false);
	const [localBurstItems, setLocalBurstItems] = useState<ChatMessageData[]>([]);
	const [finishedKeys, setFinishedKeys] = useState<Set<string>>(new Set());

	// Lọc các bình luận có gắn số trang hiện tại còn trong hạn 5 phút (chỉ chạy 1 lần mỗi bình luận)
	const pageDanmakuList = useMemo(() => {
		const combined = [...chapterMessages, ...localBurstItems];
		const seen = new Set<number>();
		const now = Date.now();
		return combined
			.filter((m) => {
				if (!m.message || m.pageNumber !== currentPage) return false;
				if (m.createdAt) {
					const createdTime = Date.parse(m.createdAt);
					if (Number.isFinite(createdTime) && now - createdTime > DANMAKU_TTL_MS) {
						return false;
					}
				}
				if (seen.has(m.id)) return false;
				seen.add(m.id);
				return !finishedKeys.has(`${currentPage}-${m.id}`);
			})
			.slice(-8);
	}, [chapterMessages, localBurstItems, currentPage, finishedKeys]);

	useEffect(() => {
		setLocalBurstItems([]);
		setFinishedKeys(new Set());
	}, [chapterId]);

	const sendDanmaku = async (text: string) => {
		if (!currentUser) {
			showToast('Đăng nhập để thả Danmaku cho trang này.', 'warning');
			openLoginRequest();
			return;
		}
		const trimmed = text.trim();
		if (!trimmed || isSending) return;
		if (isProfane(trimmed)) {
			showToast('Nội dung chứa từ ngữ không phù hợp.', 'warning');
			return;
		}

		setIsSending(true);
		try {
			const token = localStorage.getItem(TOKEN_STORAGE_KEY);
			const response = await fetch(`${API_URL}/chat/message`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify({
					comicId,
					chapterId,
					pageNumber: currentPage,
					message: trimmed,
				}),
			});
			const created: ChatMessageData = await response.json();
			if (!response.ok) {
				throw new Error('Không thể gửi Danmaku.');
			}
			setLocalBurstItems((prev) => [...prev, created]);
			onMessagePosted?.(created);
			setDraft('');
			setIsComposerOpen(false);
		} catch (error: unknown) {
			console.error('Lỗi gửi Danmaku:', error);
			showToast('Không thể gửi cảm xúc lúc này.', 'error');
		} finally {
			setIsSending(false);
		}
	};

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		void sendDanmaku(draft);
	};

	if (!enabled) return null;

	return (
		<>
			<div className="reader-danmaku-stage" aria-hidden="true">
				{pageDanmakuList.map((item, idx) => {
					const itemKey = `${currentPage}-${item.id}`;
					return (
						<div
							key={itemKey}
							className="reader-danmaku-item"
							style={{
								top: `${12 + (idx % 4) * 20}%`,
								animationDuration: `${9 + (idx % 3) * 2.2}s`,
								animationDelay: `${(idx % 4) * 0.9}s`,
							}}
							onAnimationEnd={() => {
								setFinishedKeys((prev) => {
									if (prev.has(itemKey)) return prev;
									const next = new Set(prev);
									next.add(itemKey);
									return next;
								});
							}}
						>
							<span className="reader-danmaku-author">{item.userName}:</span>
							<span>{item.message}</span>
						</div>
					);
				})}
			</div>

			<div className="reader-danmaku-fab-wrap">
				{isComposerOpen ? (
					<div className="reader-danmaku-popover">
						<div className="reader-danmaku-popover-head">
							<span>
								<Sparkles size={14} /> Cảm xúc Trang {currentPage} · 5 phút
							</span>
							<button
								type="button"
								onClick={() => setIsComposerOpen(false)}
								className="reader-danmaku-close"
								title="Đóng"
							>
								<X size={15} />
							</button>
						</div>

						<div className="reader-danmaku-quick-row">
							{QUICK_REACTIONS.map((label) => (
								<button
									key={label}
									type="button"
									className="reader-danmaku-quick-chip"
									disabled={isSending}
									onClick={() => void sendDanmaku(label)}
								>
									{label}
								</button>
							))}
						</div>

						<form className="reader-danmaku-form" onSubmit={handleSubmit}>
							<input
								type="text"
								maxLength={120}
								placeholder={`Bình luận nhanh cho Trang ${currentPage}...`}
								value={draft}
								onChange={(e) => setDraft(e.target.value)}
								disabled={isSending}
							/>
							<button
								type="submit"
								disabled={!draft.trim() || isSending}
								title="Gửi Danmaku"
							>
								<SendHorizontal size={15} />
							</button>
						</form>
					</div>
				) : (
					<button
						type="button"
						className="reader-danmaku-fab"
						onClick={() => setIsComposerOpen(true)}
						title={`Thả cảm xúc / Danmaku cho Trang ${currentPage}`}
					>
						<Sparkles size={16} />
						<span>Danmaku T.{currentPage}</span>
					</button>
				)}
			</div>
		</>
	);
};

export default DanmakuOverlay;
