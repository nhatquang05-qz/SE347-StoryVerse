import React, { useEffect, useRef, useState, useCallback } from 'react';
import '../../../assets/styles/ChatLog.css';
import ChatMessage, { type ChatMessageData } from './ChatMessage';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import {
	SendHorizontal,
	ImagePlus,
	Smile,
	X,
	Clock,
	MessagesSquare,
	MessageCircle,
	Loader2,
	CornerUpLeft,
	Lock,
} from 'lucide-react';
import ProfanityWarningPopup from '../../popups/ProfanityWarningPopup';
import { isProfane } from '../../../utils/profanityList';
import StickerPicker from './StickerPicker';
import ReportModal from '../../community/ReportModal';
import type { Sticker } from '../../../utils/stickerUtils';
import {
	getBanInfo,
	setBanInfo,
	calculateBanDurationMinutes,
	formatRemainingTime,
	type BanInfo,
} from '../../../utils/chatBanUtils';
import UserDetailModal from '../UserDetailModal';
import { io, Socket } from 'socket.io-client';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

const SOCKET_URL = API_URL.replace('/api', '') || 'http://localhost:3000';

const TOKEN_STORAGE_KEY = 'storyverse_token';
const MAX_GLOBAL_MESSAGES = 50;

interface TopMember {
	id: string;
	[key: string]: any;
}

const ChatLog: React.FC = () => {
	const { currentUser } = useAuth();
	const { showToast } = useToast();

	const [messages, setMessages] = useState<ChatMessageData[]>([]);
	const [isLoading, setIsLoading] = useState(true);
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
	const socketRef = useRef<Socket | null>(null);

	const systemKey = localStorage.getItem('user_level_system') || 'Ma Vương';
	const renderKey = currentUser
		? `${currentUser.id}-${currentUser.level}-${systemKey}`
		: 'default';

	useEffect(() => {
		socketRef.current = io(SOCKET_URL);

		socketRef.current.emit('join_room', 'global');

		socketRef.current.on('receive_message', (newMsg: ChatMessageData) => {
			setMessages((prevMessages) => {
				if (prevMessages.some((m) => m.id === newMsg.id)) return prevMessages;

				const updatedMessages = [...prevMessages, newMsg];
				return updatedMessages.slice(-MAX_GLOBAL_MESSAGES);
			});

			if (chatMessagesListRef.current) {
				setTimeout(() => {
					chatMessagesListRef.current!.scrollTop =
						chatMessagesListRef.current!.scrollHeight;
				}, 100);
			}
		});

		socketRef.current.on(
			'update_like',
			(data: { messageId: number; userId: string | number; isLiked: boolean }) => {
				const targetUserId = String(data.userId);
				setMessages((prevMessages) =>
					prevMessages.map((msg) => {
						if (msg.id === data.messageId) {
							const currentLikes = (msg.likes || []).map((id) => String(id));
							let newLikes = Array.from(new Set(currentLikes));

							if (data.isLiked) {
								if (!newLikes.includes(targetUserId)) newLikes.push(targetUserId);
							} else {
								newLikes = newLikes.filter((id) => id !== targetUserId);
							}
							return { ...msg, likes: newLikes };
						}
						return msg;
					}),
				);
			},
		);

		socketRef.current.on('delete_message', (data: { messageId: number }) => {
			setMessages((prevMessages) => prevMessages.filter((msg) => msg.id !== data.messageId));
			setReplyingTo((prev) => (prev && prev.id === data.messageId ? null : prev));
		});

		return () => {
			if (socketRef.current) {
				socketRef.current.emit('leave_room', 'global');
				socketRef.current.disconnect();
			}
		};
	}, []);

	useEffect(() => {
		const fetchTopMembers = async () => {
			try {
				const response = await fetch(`${API_URL}/users/top?limit=3`);
				if (response.ok) {
					const data = await response.json();
					setTopMembers(data);
				}
			} catch (error) {
				console.error('Error fetching top members:', error);
			}
		};
		fetchTopMembers();
	}, []);

	const fetchMessages = useCallback(async () => {
		setIsLoading(true);
		try {
			const response = await fetch(`${API_URL}/chat/global`);
			if (!response.ok) throw new Error('Failed to fetch messages');
			const data: ChatMessageData[] = await response.json();
			setMessages(data);
		} catch (error: any) {
			console.error('Error loading global chat messages:', error);
			showToast(error.message, 'error');
		} finally {
			setIsLoading(false);
		}
	}, [showToast]);

	useEffect(() => {
		fetchMessages();
	}, [fetchMessages]);

	useEffect(() => {
		if (currentUser) {
			const banInfo = getBanInfo(currentUser.id);
			setCurrentBanInfo(banInfo);
			setRemainingBanTime(formatRemainingTime(banInfo.banExpiry));
		} else {
			setCurrentBanInfo(null);
			setRemainingBanTime(null);
		}

		const interval = setInterval(() => {
			if (currentUser && currentBanInfo?.banExpiry) {
				const remaining = formatRemainingTime(currentBanInfo.banExpiry);
				setRemainingBanTime(remaining);
				if (!remaining && currentBanInfo.banExpiry) {
					setCurrentBanInfo((prev) => (prev ? { ...prev, banExpiry: null } : null));
				}
			}
		}, 1000);

		return () => clearInterval(interval);
	}, [currentUser, currentBanInfo?.banExpiry]);

	useEffect(() => {
		if (chatMessagesListRef.current) {
			chatMessagesListRef.current.scrollTop = chatMessagesListRef.current.scrollHeight;
		}
	}, [messages, renderKey]);

	useEffect(() => {
		if (replyingTo && messageInputRef.current) {
			messageInputRef.current.focus();
		}
	}, [replyingTo]);

	useEffect(() => {
		function handleClickOutside(event: MouseEvent) {
			if (
				stickerPickerRef.current &&
				!stickerPickerRef.current.contains(event.target as Node)
			) {
				const stickerButton = document.querySelector('.sticker-picker-btn');
				if (!stickerButton || !stickerButton.contains(event.target as Node)) {
					setShowStickerPicker(false);
				}
			}
		}
		document.addEventListener('mousedown', handleClickOutside);
		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
		};
	}, [stickerPickerRef]);

	const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		if (event.target.files && event.target.files[0]) {
			const file = event.target.files[0];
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
		}
	};

	const postMessageToApi = async (payload: {
		message?: string;
		imageUrl?: string;
		stickerUrl?: string;
		replyToMessageId?: number;
	}) => {
		const token = localStorage.getItem(TOKEN_STORAGE_KEY);
		try {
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
					comicId: null,
					chapterId: null,
				}),
			});
			const newMsgData = await response.json();
			if (!response.ok) throw new Error(newMsgData.error || 'Failed to send message');

			setMessages((prev) => {
				if (prev.some((m) => m.id === newMsgData.id)) return prev;
				return [...prev, newMsgData].slice(-MAX_GLOBAL_MESSAGES);
			});
		} catch (error: any) {
			console.error('Error posting message:', error);
			showToast(error.message, 'error');
		}
	};

	const handleSendMessage = async (sticker?: Sticker) => {
		if (!currentUser) {
			showToast('Bạn cần đăng nhập để nói chuyện', 'warning');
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
		const hasContent = messageContent || selectedImage || sticker;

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

			const newBanInfo: BanInfo = {
				...currentBanStatus,
				violations: updatedViolations,
				banExpiry: newBanExpiry,
			};

			setBanInfo(currentUser.id, newBanInfo);
			setCurrentBanInfo(newBanInfo);
			showToast(banMessage, banDurationMinutes > 0 ? 'error' : 'warning');
			resetInputs();
			setIsSending(false);
			return;
		}

		try {
			let imageUrl: string | undefined = undefined;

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
				if (!uploadRes.ok) throw new Error(uploadData.error || 'Image upload failed');
				imageUrl = uploadData.imageUrl;
			}

			await postMessageToApi({
				message: messageContent,
				imageUrl,
				stickerUrl: sticker?.url,
				replyToMessageId: replyingTo?.id,
			});

			resetInputs();
		} catch (error: any) {
			console.error('Error sending message:', error);
			showToast(error.message, 'error');
		} finally {
			setIsSending(false);
		}
	};

	const handleFormSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		handleSendMessage();
	};

	const handleStickerSelect = (sticker: Sticker) => {
		handleSendMessage(sticker);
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
			if (!currentUser) return;
			const currentUserIdStr = String(currentUser.id);

			setMessages((prevMessages) =>
				prevMessages.map((msg) => {
					if (msg.id === messageId) {
						const currentLikes = Array.from(
							new Set((msg.likes || []).map((id) => String(id))),
						);
						const isLiked = currentLikes.includes(currentUserIdStr);
						const newLikes = isLiked
							? currentLikes.filter((id) => id !== currentUserIdStr)
							: [...currentLikes, currentUserIdStr];
						return { ...msg, likes: newLikes };
					}
					return msg;
				}),
			);

			try {
				const token = localStorage.getItem(TOKEN_STORAGE_KEY);
				const response = await fetch(`${API_URL}/chat/like/${messageId}`, {
					method: 'POST',
					headers: { Authorization: `Bearer ${token}` },
				});
				if (!response.ok) throw new Error('Like request failed');
			} catch (error) {
				console.error('Error liking message:', error);
				showToast('Lỗi khi thích tin nhắn.', 'error');
			}
		},
		[currentUser, showToast],
	);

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
					throw new Error(data.error || 'Không thể xoá tin nhắn.');
				}

				setMessages((prevMessages) => prevMessages.filter((msg) => msg.id !== messageId));
				setReplyingTo((prev) => (prev && prev.id === messageId ? null : prev));
				showToast('Đã xoá tin nhắn.', 'success');
			} catch (error) {
				console.error('Error deleting message:', error);
				const message =
					error instanceof Error ? error.message : 'Lỗi khi xoá tin nhắn.';
				showToast(message, 'error');
			}
		},
		[currentUser, showToast],
	);

	const handleReplyMessage = useCallback(
		(messageId: number, authorName: string) => {
			if (!currentUser) return;
			setReplyingTo({ id: messageId, author: authorName });
			setShowStickerPicker(false);
		},
		[currentUser],
	);

	const handleReportClick = useCallback(
		(messageId: number) => {
			if (!currentUser) {
				showToast('Bạn cần đăng nhập để báo cáo', 'warning');
				return;
			}
			setReportMessageId(messageId);
			setReportReason('Spam');
			setShowReportModal(true);
		},
		[currentUser, showToast],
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
				throw new Error('Gửi báo cáo thất bại');
			}

			showToast('Báo cáo đã được gửi thành công!', 'success');
			setShowReportModal(false);
		} catch (error) {
			console.error('Lỗi khi gửi báo cáo:', error);
			showToast('Có lỗi xảy ra khi gửi báo cáo.', 'error');
		}
	};

	const cancelReply = () => {
		setReplyingTo(null);
	};

	const toggleStickerPicker = () => {
		if (!showStickerPicker) {
			cancelImageSelection();
		}
		setShowStickerPicker(!showStickerPicker);
	};

	const getRank = (userId: string) => {
		const index = topMembers.findIndex((member) => member.id === userId);
		return index !== -1 ? index + 1 : undefined;
	};

	const handleUserClick = useCallback((userId: string) => {
		setSelectedUserProfileId(userId);
		setIsUserModalOpen(true);
	}, []);

	const isCurrentlyBanned = !!remainingBanTime;

	return (
		<div key={renderKey} className="chat-room-container">
			<div className="chat-room-header">
				<div className="chat-header-title-group">
					<span className="chat-header-icon" aria-hidden="true">
						<MessagesSquare size={18} />
					</span>
					<div className="chat-header-text">
						<h3 className="chat-header-title">Vạn Hữu Đàm Đạo</h3>
						<span className="chat-header-subtitle">Phòng trò chuyện cộng đồng</span>
					</div>
				</div>
				<div className="chat-header-status">
					<span className="chat-live-dot" aria-hidden="true" />
					<span>Trực tuyến</span>
				</div>
			</div>

			<div className="chat-messages-list" ref={chatMessagesListRef}>
				{isLoading && (
					<div className="chat-state-box">
						<Loader2 size={22} className="chat-spin-icon" />
						<p>Đang tải tin nhắn...</p>
					</div>
				)}
				{!isLoading && messages.length === 0 && (
					<div className="chat-state-box">
						<MessageCircle size={28} className="chat-empty-icon" />
						<p>Chưa có tin nhắn nào. Hãy mở lời giao lưu cùng đạo hữu!</p>
					</div>
				)}
				{messages.map((msg: ChatMessageData) => {
					const rank = getRank(msg.userId);
					return (
						<ChatMessage
							key={msg.id}
							msg={msg}
							onReport={handleReportClick}
							onDelete={handleDeleteMessage}
							onLike={handleLikeMessage}
							onReply={handleReplyMessage}
							onUserClick={handleUserClick}
							currentUserId={currentUser?.id || null}
							rank={rank}
						/>
					);
				})}
			</div>

			{currentUser ? (
				<div className="chat-composer-wrapper">
					{isCurrentlyBanned && (
						<div className="chat-ban-indicator">
							<Clock size={15} />
							<span>
								Bạn đang bị cấm chat. Thời gian còn lại: {remainingBanTime}
							</span>
						</div>
					)}
					<form className="chat-input-form" onSubmit={handleFormSubmit}>
						{showStickerPicker && (
							<div ref={stickerPickerRef}>
								<StickerPicker
									onStickerSelect={handleStickerSelect}
									onClose={() => setShowStickerPicker(false)}
								/>
							</div>
						)}
						{(replyingTo || imagePreviewUrl) && (
							<div className="input-previews">
								{replyingTo && (
									<div className="replying-to-indicator">
										<CornerUpLeft size={13} className="replying-to-icon" />
										<span>
											Trả lời <strong>@{replyingTo.author}</strong>
										</span>
										<button
											type="button"
											onClick={cancelReply}
											className="cancel-reply-btn"
											title="Hủy trả lời"
										>
											<X size={14} />
										</button>
									</div>
								)}
								{imagePreviewUrl && (
									<div className="image-preview-container">
										<img
											src={imagePreviewUrl}
											alt="Xem trước"
											className="image-preview"
										/>
										<button
											type="button"
											onClick={cancelImageSelection}
											className="cancel-image-btn"
											title="Xóa ảnh"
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
							accept="image/png, image/jpeg, image/gif"
							style={{ display: 'none' }}
						/>
						<div
							className={`chat-input-bar ${isCurrentlyBanned ? 'is-banned' : ''}`}
						>
							<div className="chat-input-tools">
								<button
									type="button"
									className={`image-upload-btn sticker-picker-btn ${showStickerPicker ? 'is-active' : ''}`}
									onClick={toggleStickerPicker}
									title="Chọn sticker"
									disabled={!!selectedImage || isCurrentlyBanned || isSending}
								>
									<Smile size={19} />
								</button>
								<button
									type="button"
									className="image-upload-btn"
									onClick={handleImageButtonClick}
									title="Đính kèm ảnh"
									disabled={!!selectedImage || isCurrentlyBanned || isSending}
								>
									<ImagePlus size={19} />
								</button>
							</div>

							<input
								ref={messageInputRef}
								type="text"
								placeholder={
									isCurrentlyBanned
										? 'Bạn đang bị cấm chat...'
										: replyingTo
											? `Trả lời @${replyingTo.author}...`
											: selectedImage
												? 'Thêm chú thích cho ảnh...'
												: 'Nhập tin nhắn để đàm đạo...'
								}
								value={newMessage}
								onChange={(e) => setNewMessage(e.target.value)}
								disabled={isCurrentlyBanned || isSending}
								className={isCurrentlyBanned ? 'input-banned' : ''}
							/>
							<button
								type="submit"
								className="send-btn"
								title="Gửi tin nhắn"
								disabled={
									(!newMessage.trim() && !selectedImage && !showStickerPicker) ||
									isCurrentlyBanned ||
									isSending
								}
							>
								{isSending ? (
									<Loader2 size={17} className="chat-spin-icon" />
								) : (
									<SendHorizontal size={17} />
								)}
							</button>
						</div>
					</form>
				</div>
			) : (
				<div className="chat-login-prompt">
					<Lock size={15} />
					<span>Bạn cần đăng nhập để tham gia đàm đạo cùng mọi người.</span>
				</div>
			)}

			{}
			<UserDetailModal
				userId={selectedUserProfileId}
				isOpen={isUserModalOpen}
				onClose={() => setIsUserModalOpen(false)}
			/>

			<ProfanityWarningPopup
				isOpen={isWarningPopupOpen}
				onClose={() => setIsWarningPopupOpen(false)}
			/>

			{}
			<ReportModal
				isOpen={showReportModal}
				targetType="chat_message"
				reason={reportReason}
				setReason={setReportReason}
				onClose={() => setShowReportModal(false)}
				onSubmit={handleSubmitReport}
			/>
		</div>
	);
};

export default ChatLog;
