import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { io, type Socket } from 'socket.io-client';
import {
	SendHorizontal,
	ImagePlus,
	Smile,
	X,
	Clock,
	MessageSquareText,
	MessageCircle,
	Loader2,
	CornerUpLeft,
	Lock,
	RefreshCw,
	Flame,
	ArrowDownWideNarrow,
	ArrowUpNarrowWide,
} from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import ChatMessage, { type ChatMessageData } from './ChatMessage';
import ProfanityWarningPopup from '../../popups/ProfanityWarningPopup';
import { isProfane } from '../../../utils/profanityList';
import StickerPicker from './StickerPicker';
import ReportModal from '../../community/ReportModal';
import UserDetailModal from '../UserDetailModal';
import type { Sticker } from '../../../utils/stickerUtils';
import {
	getBanInfo,
	setBanInfo,
	calculateBanDurationMinutes,
	formatRemainingTime,
	type BanInfo,
} from '../../../utils/chatBanUtils';
import '../../../assets/styles/ChapterChat.css';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
const SOCKET_URL = API_URL.replace(/\/api\/?$/, '') || 'http://localhost:3000';
const TOKEN_STORAGE_KEY = 'storyverse_token';
const MAX_COMMENT_LENGTH = 500;

type SortOrder = 'newest' | 'oldest' | 'top';

interface TopMember {
	id: string | number;
}

interface ChapterChatProps {
	comicId: number;
	chapterId: number;
	chapterNumber?: string | number;
	currentPage?: number;
	onMessagesChange?: (messages: ChatMessageData[]) => void;
}

const ChapterChat: React.FC<ChapterChatProps> = ({
	comicId,
	chapterId,
	chapterNumber,
	currentPage,
	onMessagesChange,
}) => {
	const { currentUser, openLoginRequest } = useAuth();
	const { showToast } = useToast();

	const [messages, setMessages] = useState<ChatMessageData[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [loadError, setLoadError] = useState<string | null>(null);
	const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
	const [tagCurrentPage, setTagCurrentPage] = useState(false);

	useEffect(() => {
		onMessagesChange?.(messages);
	}, [messages, onMessagesChange]);

	const [newMessage, setNewMessage] = useState('');
	const [selectedImage, setSelectedImage] = useState<File | null>(null);
	const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
	const [replyingTo, setReplyingTo] = useState<{ id: number; author: string } | null>(null);
	const [showStickerPicker, setShowStickerPicker] = useState(false);
	const [isWarningPopupOpen, setIsWarningPopupOpen] = useState(false);
	const [isSending, setIsSending] = useState(false);

	const [currentBanInfo, setCurrentBanInfo] = useState<BanInfo | null>(null);
	const [remainingBanTime, setRemainingBanTime] = useState<string | null>(null);

	const [topMembers, setTopMembers] = useState<TopMember[]>([]);
	const [selectedUserProfileId, setSelectedUserProfileId] = useState<string | null>(null);
	const [isUserModalOpen, setIsUserModalOpen] = useState(false);

	const [showReportModal, setShowReportModal] = useState(false);
	const [reportMessageId, setReportMessageId] = useState<number | null>(null);
	const [reportReason, setReportReason] = useState('Spam');

	const chatMessagesListRef = useRef<HTMLDivElement>(null);
	const fileInputRef = useRef<HTMLInputElement>(null);
	const messageInputRef = useRef<HTMLInputElement>(null);
	const stickerPickerRef = useRef<HTMLDivElement>(null);
	const stickerButtonRef = useRef<HTMLButtonElement>(null);
	const socketRef = useRef<Socket | null>(null);

	const fetchMessages = useCallback(
		async (signal?: AbortSignal) => {
			setIsLoading(true);
			setLoadError(null);
			try {
				const response = await fetch(`${API_URL}/chat/chapter/${comicId}/${chapterId}`, {
					signal,
				});
				if (!response.ok) {
					throw new Error('Không thể tải bình luận chương này.');
				}
				const data: ChatMessageData[] = await response.json();
				setMessages(Array.isArray(data) ? data : []);
			} catch (error: unknown) {
				if (error instanceof DOMException && error.name === 'AbortError') return;
				console.error('Lỗi tải tin nhắn chương:', error);
				setLoadError('Không thể tải bình luận lúc này. Vui lòng thử lại.');
				setMessages([]);
			} finally {
				if (!signal?.aborted) {
					setIsLoading(false);
				}
			}
		},
		[comicId, chapterId],
	);

	// Tải danh sách bình luận và reset trạng thái nhập liệu khi đổi chương
	useEffect(() => {
		const controller = new AbortController();
		setNewMessage('');
		setSelectedImage(null);
		setImagePreviewUrl(null);
		setReplyingTo(null);
		setShowStickerPicker(false);
		if (fileInputRef.current) fileInputRef.current.value = '';

		void fetchMessages(controller.signal);

		return () => {
			controller.abort();
		};
	}, [fetchMessages]);

	// Kết nối Socket.IO theo phòng chương để cập nhật bình luận, lượt thích, xoá realtime
	useEffect(() => {
		if (!comicId || !chapterId) return;

		const roomName = `chapter_${comicId}_${chapterId}`;
		const socket = io(SOCKET_URL);
		socketRef.current = socket;

		const joinRoom = () => {
			socket.emit('join_room', roomName);
		};

		joinRoom();
		socket.on('connect', joinRoom);

		socket.on('receive_message', (incomingMsg: ChatMessageData) => {
			setMessages((prev) => {
				if (prev.some((m) => m.id === incomingMsg.id)) return prev;
				return [...prev, incomingMsg];
			});
		});

		socket.on(
			'update_like',
			(data: { messageId: number; userId: string | number; isLiked: boolean }) => {
				const targetUserId = String(data.userId);
				setMessages((prev) =>
					prev.map((msg) => {
						if (msg.id !== data.messageId) return msg;
						const currentLikes = Array.from(
							new Set((msg.likes || []).map((id) => String(id))),
						);
						const nextLikes = data.isLiked
							? currentLikes.includes(targetUserId)
								? currentLikes
								: [...currentLikes, targetUserId]
							: currentLikes.filter((id) => id !== targetUserId);
						return { ...msg, likes: nextLikes };
					}),
				);
			},
		);

		socket.on('delete_message', (data: { messageId: number }) => {
			setMessages((prev) => prev.filter((msg) => msg.id !== data.messageId));
			setReplyingTo((prev) => (prev && prev.id === data.messageId ? null : prev));
		});

		return () => {
			socket.off('connect', joinRoom);
			socket.emit('leave_room', roomName);
			socket.disconnect();
			socketRef.current = null;
		};
	}, [comicId, chapterId]);

	// Lấy top 3 thành viên để hiển thị huy hiệu hạng
	useEffect(() => {
		const controller = new AbortController();
		const fetchTopMembers = async () => {
			try {
				const response = await fetch(`${API_URL}/users/top?limit=3`, {
					signal: controller.signal,
				});
				if (response.ok) {
					const data: TopMember[] = await response.json();
					setTopMembers(Array.isArray(data) ? data : []);
				}
			} catch (error: unknown) {
				if (error instanceof DOMException && error.name === 'AbortError') return;
				console.error('Lỗi tải danh sách top thành viên:', error);
			}
		};
		void fetchTopMembers();
		return () => controller.abort();
	}, []);

	// Theo dõi trạng thái cấm chat
	useEffect(() => {
		if (currentUser) {
			const banInfo = getBanInfo(currentUser.id);
			setCurrentBanInfo(banInfo);
			setRemainingBanTime(formatRemainingTime(banInfo.banExpiry));
		} else {
			setCurrentBanInfo(null);
			setRemainingBanTime(null);
		}

		const interval = window.setInterval(() => {
			if (currentUser && currentBanInfo?.banExpiry) {
				const remaining = formatRemainingTime(currentBanInfo.banExpiry);
				setRemainingBanTime(remaining);
				if (!remaining) {
					setCurrentBanInfo((prev) => (prev ? { ...prev, banExpiry: null } : null));
				}
			}
		}, 1000);

		return () => window.clearInterval(interval);
	}, [currentUser, currentBanInfo?.banExpiry]);

	useEffect(() => {
		if (replyingTo && messageInputRef.current) {
			messageInputRef.current.focus();
		}
	}, [replyingTo]);

	useEffect(() => {
		if (!showStickerPicker) return;

		const handleClickOutside = (event: MouseEvent) => {
			const target = event.target as Node;
			if (
				stickerPickerRef.current &&
				!stickerPickerRef.current.contains(target) &&
				(!stickerButtonRef.current || !stickerButtonRef.current.contains(target))
			) {
				setShowStickerPicker(false);
			}
		};

		document.addEventListener('mousedown', handleClickOutside);
		return () => document.removeEventListener('mousedown', handleClickOutside);
	}, [showStickerPicker]);

	const sortedMessages = useMemo(() => {
		if (sortOrder === 'oldest') return messages;
		if (sortOrder === 'top') {
			return [...messages].sort((a, b) => {
				const likeDiff = (b.likes?.length || 0) - (a.likes?.length || 0);
				if (likeDiff !== 0) return likeDiff;
				return b.id - a.id;
			});
		}
		return [...messages].reverse();
	}, [messages, sortOrder]);

	const getRank = useCallback(
		(userId: string): number | undefined => {
			const idx = topMembers.findIndex((member) => String(member.id) === String(userId));
			return idx !== -1 ? idx + 1 : undefined;
		},
		[topMembers],
	);

	const scrollToNewComment = useCallback(() => {
		const listEl = chatMessagesListRef.current;
		if (!listEl) return;
		window.requestAnimationFrame(() => {
			if (sortOrder === 'oldest') {
				listEl.scrollTo({ top: listEl.scrollHeight, behavior: 'smooth' });
			} else {
				listEl.scrollTo({ top: 0, behavior: 'smooth' });
			}
		});
	}, [sortOrder]);

	const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		if (!file) return;

		if (file.size > 5 * 1024 * 1024) {
			showToast('Kích thước ảnh quá lớn (tối đa 5MB).', 'warning');
			if (fileInputRef.current) fileInputRef.current.value = '';
			return;
		}
		setSelectedImage(file);
		setShowStickerPicker(false);
		const reader = new FileReader();
		reader.onloadend = () => {
			setImagePreviewUrl(reader.result as string);
		};
		reader.readAsDataURL(file);
	};

	const postMessageToApi = async (payload: {
		message?: string;
		imageUrl?: string;
		stickerUrl?: string;
		replyToMessageId?: number;
	}) => {
		const token = localStorage.getItem(TOKEN_STORAGE_KEY);
		const response = await fetch(`${API_URL}/chat/message`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${token}`,
			},
			body: JSON.stringify({
				message: payload.message || null,
				imageUrl: payload.imageUrl || null,
				stickerUrl: payload.stickerUrl || null,
				replyToMessageId: payload.replyToMessageId || null,
				comicId,
				chapterId,
				pageNumber: tagCurrentPage && currentPage ? currentPage : null,
			}),
		});

		const newMsgData = await response.json();
		if (!response.ok) {
			throw new Error(newMsgData.error || 'Không thể gửi bình luận.');
		}

		setMessages((prev) => {
			if (prev.some((m) => m.id === newMsgData.id)) return prev;
			return [...prev, newMsgData];
		});
		scrollToNewComment();
	};

	const handleSendMessage = async (sticker?: Sticker) => {
		if (!currentUser) {
			showToast('Bạn cần đăng nhập để bình luận.', 'warning');
			openLoginRequest();
			return;
		}

		const currentBanStatus = getBanInfo(currentUser.id);
		setCurrentBanInfo(currentBanStatus);
		const now = Date.now();
		if (currentBanStatus.banExpiry && currentBanStatus.banExpiry > now) {
			const timeLeft = formatRemainingTime(currentBanStatus.banExpiry);
			showToast(`Bạn đang bị cấm chat. Thời gian còn lại: ${timeLeft}`, 'error');
			setRemainingBanTime(timeLeft);
			return;
		}

		const messageContent = newMessage.trim();
		const hasContent = Boolean(messageContent || selectedImage || sticker);
		if (!hasContent || isSending) return;

		setIsSending(true);

		const resetInputs = () => {
			setNewMessage('');
			setSelectedImage(null);
			setImagePreviewUrl(null);
			setReplyingTo(null);
			setShowStickerPicker(false);
			if (fileInputRef.current) fileInputRef.current.value = '';
		};

		if (messageContent && isProfane(messageContent)) {
			setIsWarningPopupOpen(true);

			const updatedViolations = currentBanStatus.violations + 1;
			const banDurationMinutes = calculateBanDurationMinutes(updatedViolations);
			let newBanExpiry: number | null = null;
			let banMessage = `Bạn đã sử dụng từ ngữ không phù hợp lần ${updatedViolations}.`;

			if (banDurationMinutes > 0) {
				newBanExpiry = Date.now() + banDurationMinutes * 60 * 1000;
				const durationHours = Math.floor(banDurationMinutes / 60);
				const durationMinutes = banDurationMinutes % 60;
				let durationString = '';
				if (durationHours > 0) durationString += `${durationHours} giờ `;
				if (durationMinutes > 0) durationString += `${durationMinutes} phút`;
				banMessage += ` Bạn bị cấm chat trong ${durationString.trim()}.`;
				setRemainingBanTime(formatRemainingTime(newBanExpiry));
			} else {
				banMessage += ' Hãy cẩn thận hơn nhé!';
			}

			const updatedBanInfo: BanInfo = {
				...currentBanStatus,
				violations: updatedViolations,
				banExpiry: newBanExpiry,
			};

			setBanInfo(currentUser.id, updatedBanInfo);
			setCurrentBanInfo(updatedBanInfo);
			showToast(banMessage, banDurationMinutes > 0 ? 'error' : 'warning');
			resetInputs();
			setIsSending(false);
			return;
		}

		try {
			let imageUrl: string | undefined;
			if (selectedImage) {
				const token = localStorage.getItem(TOKEN_STORAGE_KEY);
				const formData = new FormData();
				formData.append('image', selectedImage);
				formData.append('uploadType', 'chat_image');

				const uploadRes = await fetch(`${API_URL}/upload`, {
					method: 'POST',
					headers: { Authorization: `Bearer ${token}` },
					body: formData,
				});
				const uploadData = await uploadRes.json();
				if (!uploadRes.ok) {
					throw new Error(uploadData.error || 'Tải ảnh lên thất bại.');
				}
				imageUrl = uploadData.imageUrl;
			}

			await postMessageToApi({
				message: messageContent,
				imageUrl,
				stickerUrl: sticker?.url,
				replyToMessageId: replyingTo?.id,
			});

			resetInputs();
		} catch (error: unknown) {
			console.error('Lỗi gửi bình luận chương:', error);
			const message = error instanceof Error ? error.message : 'Không thể gửi bình luận.';
			showToast(message, 'error');
		} finally {
			setIsSending(false);
		}
	};

	const handleFormSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		void handleSendMessage();
	};

	const handleStickerSelect = (sticker: Sticker) => {
		void handleSendMessage(sticker);
	};

	const handleImageButtonClick = () => {
		setShowStickerPicker(false);
		fileInputRef.current?.click();
	};

	const cancelImageSelection = () => {
		setSelectedImage(null);
		setImagePreviewUrl(null);
		if (fileInputRef.current) fileInputRef.current.value = '';
	};

	const handleLikeMessage = useCallback(
		async (messageId: number) => {
			if (!currentUser) {
				openLoginRequest();
				return;
			}

			const currentUserIdStr = String(currentUser.id);
			let previousLikes: string[] = [];

			setMessages((prev) =>
				prev.map((msg) => {
					if (msg.id !== messageId) return msg;
					const normalized = Array.from(
						new Set((msg.likes || []).map((id) => String(id))),
					);
					previousLikes = normalized;
					const isLiked = normalized.includes(currentUserIdStr);
					const nextLikes = isLiked
						? normalized.filter((id) => id !== currentUserIdStr)
						: [...normalized, currentUserIdStr];
					return { ...msg, likes: nextLikes };
				}),
			);

			try {
				const token = localStorage.getItem(TOKEN_STORAGE_KEY);
				const response = await fetch(`${API_URL}/chat/like/${messageId}`, {
					method: 'POST',
					headers: { Authorization: `Bearer ${token}` },
				});
				if (!response.ok) throw new Error('Không thể cập nhật lượt thích.');
			} catch (error: unknown) {
				console.error('Lỗi khi thích bình luận:', error);
				showToast('Lỗi khi thích bình luận.', 'error');
				setMessages((prev) =>
					prev.map((msg) =>
						msg.id === messageId ? { ...msg, likes: previousLikes } : msg,
					),
				);
			}
		},
		[currentUser, openLoginRequest, showToast],
	);

	const handleReplyMessage = useCallback(
		(messageId: number, authorName: string) => {
			if (!currentUser) {
				openLoginRequest();
				return;
			}
			setReplyingTo({ id: messageId, author: authorName });
			setShowStickerPicker(false);
		},
		[currentUser, openLoginRequest],
	);

	const handleUserClick = useCallback((userId: string) => {
		setSelectedUserProfileId(userId);
		setIsUserModalOpen(true);
	}, []);

	const handleReportClick = useCallback(
		(messageId: number) => {
			if (!currentUser) {
				showToast('Bạn cần đăng nhập để báo cáo.', 'warning');
				openLoginRequest();
				return;
			}
			setReportMessageId(messageId);
			setReportReason('Spam');
			setShowReportModal(true);
		},
		[currentUser, openLoginRequest, showToast],
	);

	const handleSubmitReport = async () => {
		if (!reportMessageId) return;
		const token = localStorage.getItem(TOKEN_STORAGE_KEY);
		try {
			const response = await fetch(`${API_URL}/reports`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify({
					targetId: reportMessageId,
					targetType: 'CHAT_MESSAGE',
					reason: reportReason,
				}),
			});

			if (!response.ok) {
				throw new Error('Gửi báo cáo thất bại.');
			}

			showToast('Báo cáo đã được gửi thành công!', 'success');
			setShowReportModal(false);
		} catch (error: unknown) {
			console.error('Lỗi khi gửi báo cáo:', error);
			showToast('Có lỗi xảy ra khi gửi báo cáo.', 'error');
		}
	};

	const handleDeleteMessage = useCallback(
		async (messageId: number) => {
			if (!currentUser) return;

			try {
				const token = localStorage.getItem(TOKEN_STORAGE_KEY);
				const response = await fetch(`${API_URL}/chat/message/${messageId}`, {
					method: 'DELETE',
					headers: { Authorization: `Bearer ${token}` },
				});
				const data = await response.json().catch(() => ({}));
				if (!response.ok) {
					throw new Error(data.error || 'Không thể xoá bình luận.');
				}

				setMessages((prev) => prev.filter((msg) => msg.id !== messageId));
				setReplyingTo((prev) => (prev && prev.id === messageId ? null : prev));
				showToast('Đã xoá bình luận.', 'success');
			} catch (error: unknown) {
				console.error('Lỗi khi xoá bình luận:', error);
				const message =
					error instanceof Error ? error.message : 'Lỗi khi xoá bình luận.';
				showToast(message, 'error');
			}
		},
		[currentUser, showToast],
	);

	const toggleStickerPicker = () => {
		if (!showStickerPicker) {
			cancelImageSelection();
		}
		setShowStickerPicker((prev) => !prev);
	};

	const isCurrentlyBanned = Boolean(remainingBanTime);
	const canSubmit = Boolean(newMessage.trim() || selectedImage) && !isCurrentlyBanned && !isSending;

	return (
		<section className="chapter-chat-container" aria-label="Bình luận chương">
			<div className="chapter-chat-header">
				<div className="chapter-chat-title-group">
					<div className="chapter-chat-icon" aria-hidden="true">
						<MessageSquareText size={18} />
					</div>
					<div className="chapter-chat-title-text">
						<h3 className="chapter-chat-title">
							{chapterNumber !== undefined
								? `Bình luận Chương ${chapterNumber}`
								: 'Bình luận chương'}
						</h3>
						<span className="chapter-chat-subtitle">
							{messages.length > 0
								? `${messages.length} bình luận · Cập nhật trực tiếp`
								: 'Chia sẻ cảm nhận của bạn về chương này'}
						</span>
					</div>
				</div>

				<div className="chapter-chat-sort-tabs" role="tablist" aria-label="Sắp xếp bình luận">
					<button
						type="button"
						role="tab"
						aria-selected={sortOrder === 'newest'}
						className={`chapter-chat-sort-btn ${sortOrder === 'newest' ? 'is-active' : ''}`}
						onClick={() => setSortOrder('newest')}
					>
						<ArrowDownWideNarrow size={14} />
						<span>Mới nhất</span>
					</button>
					<button
						type="button"
						role="tab"
						aria-selected={sortOrder === 'top'}
						className={`chapter-chat-sort-btn ${sortOrder === 'top' ? 'is-active' : ''}`}
						onClick={() => setSortOrder('top')}
					>
						<Flame size={14} />
						<span>Nổi bật</span>
					</button>
					<button
						type="button"
						role="tab"
						aria-selected={sortOrder === 'oldest'}
						className={`chapter-chat-sort-btn ${sortOrder === 'oldest' ? 'is-active' : ''}`}
						onClick={() => setSortOrder('oldest')}
					>
						<ArrowUpNarrowWide size={14} />
						<span>Cũ nhất</span>
					</button>
				</div>
			</div>

			{currentUser ? (
				<div className="chapter-chat-composer">
					{isCurrentlyBanned && (
						<div className="chapter-chat-ban-banner">
							<Clock size={15} />
							<span>
								Bạn đang bị cấm bình luận. Thời gian còn lại: {remainingBanTime}
							</span>
						</div>
					)}

					<form className="chapter-chat-form" onSubmit={handleFormSubmit}>
						{showStickerPicker && (
							<div className="chapter-chat-sticker-anchor" ref={stickerPickerRef}>
								<StickerPicker
									onStickerSelect={handleStickerSelect}
									onClose={() => setShowStickerPicker(false)}
								/>
							</div>
						)}

						{(replyingTo || imagePreviewUrl) && (
							<div className="chapter-chat-previews">
								{replyingTo && (
									<div className="chapter-chat-reply-pill">
										<CornerUpLeft size={13} className="chapter-chat-reply-icon" />
										<span>
											Đang trả lời <strong>@{replyingTo.author}</strong>
										</span>
										<button
											type="button"
											onClick={() => setReplyingTo(null)}
											className="chapter-chat-pill-close"
											title="Hủy trả lời"
										>
											<X size={14} />
										</button>
									</div>
								)}
								{imagePreviewUrl && (
									<div className="chapter-chat-image-preview-box">
										<img
											src={imagePreviewUrl}
											alt="Xem trước ảnh đính kèm"
											className="chapter-chat-image-preview"
										/>
										<button
											type="button"
											onClick={cancelImageSelection}
											className="chapter-chat-image-remove"
											title="Xoá ảnh"
										>
											<X size={12} />
										</button>
									</div>
								)}
							</div>
						)}

						<input
							type="file"
							ref={fileInputRef}
							onChange={handleImageChange}
							accept="image/png, image/jpeg, image/gif, image/webp"
							style={{ display: 'none' }}
						/>

						<div
							className={`chapter-chat-input-bar ${isCurrentlyBanned ? 'is-banned' : ''}`}
						>
							<div className="chapter-chat-tools">
								<button
									ref={stickerButtonRef}
									type="button"
									className={`chapter-chat-tool-btn ${showStickerPicker ? 'is-active' : ''}`}
									onClick={toggleStickerPicker}
									title="Chọn sticker"
									disabled={Boolean(selectedImage) || isCurrentlyBanned || isSending}
								>
									<Smile size={19} />
								</button>
								<button
									type="button"
									className="chapter-chat-tool-btn"
									onClick={handleImageButtonClick}
									title="Đính kèm ảnh (tối đa 5MB)"
									disabled={Boolean(selectedImage) || isCurrentlyBanned || isSending}
								>
									<ImagePlus size={19} />
								</button>
								{currentPage && currentPage > 0 ? (
									<button
										type="button"
										className={`chapter-chat-page-toggle ${tagCurrentPage ? 'is-active' : ''}`}
										onClick={() => setTagCurrentPage((prev) => !prev)}
										title="Gắn bình luận vào trang đang đọc (hiện trên Danmaku)"
										disabled={isCurrentlyBanned || isSending}
									>
										T.{currentPage}
									</button>
								) : null}
							</div>

							<input
								ref={messageInputRef}
								type="text"
								maxLength={MAX_COMMENT_LENGTH}
								placeholder={
									isCurrentlyBanned
										? 'Bạn đang bị cấm bình luận...'
										: replyingTo
											? `Trả lời @${replyingTo.author}...`
											: selectedImage
												? 'Thêm chú thích cho ảnh...'
												: 'Viết bình luận về chương này...'
								}
								value={newMessage}
								onChange={(e) => setNewMessage(e.target.value)}
								disabled={isCurrentlyBanned || isSending}
							/>

							{newMessage.length > MAX_COMMENT_LENGTH - 80 && (
								<span className="chapter-chat-char-count">
									{newMessage.length}/{MAX_COMMENT_LENGTH}
								</span>
							)}

							<button
								type="submit"
								className="chapter-chat-send-btn"
								title="Gửi bình luận"
								disabled={!canSubmit}
							>
								{isSending ? (
									<Loader2 size={17} className="chapter-chat-spin" />
								) : (
									<SendHorizontal size={17} />
								)}
							</button>
						</div>
					</form>
				</div>
			) : (
				<div className="chapter-chat-login-banner">
					<div className="chapter-chat-login-text">
						<Lock size={15} />
						<span>Đăng nhập để bình luận, thả tim và giao lưu cùng độc giả khác.</span>
					</div>
					<button
						type="button"
						className="chapter-chat-login-btn"
						onClick={openLoginRequest}
					>
						Đăng nhập
					</button>
				</div>
			)}

			<div className="chapter-chat-messages-list" ref={chatMessagesListRef}>
				{isLoading && (
					<div className="chapter-chat-state-box">
						<Loader2 size={24} className="chapter-chat-spin" />
						<p>Đang tải bình luận...</p>
					</div>
				)}

				{!isLoading && loadError && (
					<div className="chapter-chat-state-box is-error">
						<p>{loadError}</p>
						<button
							type="button"
							className="chapter-chat-retry-btn"
							onClick={() => void fetchMessages()}
						>
							<RefreshCw size={14} />
							<span>Thử lại</span>
						</button>
					</div>
				)}

				{!isLoading && !loadError && sortedMessages.length === 0 && (
					<div className="chapter-chat-state-box">
						<MessageCircle size={30} className="chapter-chat-empty-icon" />
						<p>Chưa có bình luận nào cho chương này. Hãy là người mở lời đầu tiên!</p>
					</div>
				)}

				{!isLoading &&
					!loadError &&
					sortedMessages.map((msg) => (
						<ChatMessage
							key={msg.id}
							msg={msg}
							onReport={handleReportClick}
							onDelete={handleDeleteMessage}
							onLike={handleLikeMessage}
							onReply={handleReplyMessage}
							onUserClick={handleUserClick}
							currentUserId={currentUser?.id || null}
							rank={getRank(msg.userId)}
						/>
					))}
			</div>

			<UserDetailModal
				userId={selectedUserProfileId}
				isOpen={isUserModalOpen}
				onClose={() => setIsUserModalOpen(false)}
			/>

			<ProfanityWarningPopup
				isOpen={isWarningPopupOpen}
				onClose={() => setIsWarningPopupOpen(false)}
			/>

			<ReportModal
				isOpen={showReportModal}
				targetType="chat_message"
				reason={reportReason}
				setReason={setReportReason}
				onClose={() => setShowReportModal(false)}
				onSubmit={handleSubmitReport}
			/>
		</section>
	);
};

export default ChapterChat;
