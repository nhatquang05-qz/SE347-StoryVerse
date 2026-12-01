import React, { useState, useEffect } from 'react';
import '../../../assets/styles/ChatMessage.css';
import { useAuth } from '../../../contexts/AuthContext';
import { getEquivalentLevelTitle, getTextColorForBackground } from '../../../utils/authUtils';
import { Heart, Reply, Flag, CornerUpLeft, Trash2 } from 'lucide-react';
import top1Icon from '../../../assets/images/top1.avif';
import top2Icon from '../../../assets/images/top2.avif';
import top3Icon from '../../../assets/images/top3.avif';
import defaultAvatarImg from '../../../assets/images/defaultAvatar.webp';

export interface ChatMessageData {
	id: number;
	userId: string;
	userName: string;
	avatarUrl: string;
	timestamp: string;
	createdAt?: string | null;
	message: string;
	userLevel: number;
	levelSystem?: string;
	imageUrl?: string;
	stickerUrl?: string;
	pageNumber?: number | null;
	likes?: string[];
	replyTo?: number;
	replyToAuthor?: string;
}

interface ChatMessageProps {
	msg: ChatMessageData;
	onLike: (messageId: number) => void;
	onReply: (messageId: number, authorName: string) => void;
	onReport?: (messageId: number) => void;
	onDelete?: (messageId: number) => void | Promise<void>;
	onUserClick: (userId: string) => void;
	currentUserId: string | null;
	rank?: number;
}

const ChatMessage: React.FC<ChatMessageProps> = ({
	msg,
	onLike,
	onReply,
	onReport,
	onDelete,
	onUserClick,
	currentUserId,
	rank,
}) => {
	const { getLevelColor } = useAuth();
	const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
	const [isDeleting, setIsDeleting] = useState(false);

	useEffect(() => {
		if (!isConfirmingDelete) return;
		const timer = setTimeout(() => setIsConfirmingDelete(false), 4000);
		return () => clearTimeout(timer);
	}, [isConfirmingDelete]);

	const handleConfirmDelete = async () => {
		if (!onDelete || isDeleting) return;
		setIsDeleting(true);
		try {
			await onDelete(msg.id);
		} finally {
			setIsDeleting(false);
			setIsConfirmingDelete(false);
		}
	};
	const levelColor = msg.userLevel ? getLevelColor(msg.userLevel) : '#6c757d';
	const levelTextColor = getTextColorForBackground(levelColor);

	const normalizedLikes = Array.from(new Set((msg.likes || []).map((id) => String(id))));
	const likeCount = normalizedLikes.length;
	const isLikedByCurrentUser = currentUserId
		? normalizedLikes.includes(String(currentUserId))
		: false;

	const isOwnMessage = currentUserId ? String(currentUserId) === String(msg.userId) : false;

	const displayLevelTitle = getEquivalentLevelTitle(
		msg.userLevel,
		msg.levelSystem || 'Bình Thường',
	);

	const getAvatarSrc = (url: string | null | undefined) => {
		if (!url || url === 'defaultAvatar.webp') return defaultAvatarImg;
		return url;
	};

	return (
		<div
			className={`chat-message-item ${msg.replyTo ? 'reply-message-item' : ''} ${isOwnMessage ? 'is-own-message' : ''}`}
		>
			<div
				className="chat-avatar"
				onClick={() => onUserClick(msg.userId)}
				style={{ cursor: 'pointer' }}
			>
				<img src={getAvatarSrc(msg.avatarUrl)} alt={`${msg.userName}'s avatar`} />
			</div>
			<div className="chat-content">
				<div className="chat-header">
					<span className="user-info">
						<span
							className="user-name"
							onClick={() => onUserClick(msg.userId)}
							style={{ cursor: 'pointer' }}
						>
							{msg.userName}
						</span>
						{rank === 1 && (
							<img src={top1Icon} alt="Top 1" className="chat-rank-icon" />
						)}
						{rank === 2 && (
							<img src={top2Icon} alt="Top 2" className="chat-rank-icon" />
						)}
						{rank === 3 && (
							<img src={top3Icon} alt="Top 3" className="chat-rank-icon" />
						)}
						{msg.userLevel && (
							<span
								className="user-level"
								style={{ backgroundColor: levelColor, color: levelTextColor }}
								title={`Hệ thống: ${msg.levelSystem || 'Bình Thường'}`}
							>
								{displayLevelTitle}
							</span>
						)}
						{msg.pageNumber ? (
							<span className="chat-page-tag" title={`Bình luận tại Trang ${msg.pageNumber}`}>
								Trang {msg.pageNumber}
							</span>
						) : null}
					</span>
					<span className="timestamp">{msg.timestamp}</span>
				</div>

				{msg.replyTo && msg.replyToAuthor && (
					<div className="reply-info">
						<CornerUpLeft size={12} className="reply-info-icon" />
						<span>
							Trả lời <span className="reply-to-author">@{msg.replyToAuthor}</span>
						</span>
					</div>
				)}
				{msg.message && <div className="message-text">{msg.message}</div>}
				{msg.imageUrl && (
					<div className="message-image-container">
						<img src={msg.imageUrl} alt="Uploaded content" className="message-image" />
					</div>
				)}
				{msg.stickerUrl && (
					<div className="message-sticker-container">
						<img src={msg.stickerUrl} alt="Sticker" className="message-sticker" />
					</div>
				)}

				<div className="message-actions">
					<button
						type="button"
						className={`action-button like-button ${isLikedByCurrentUser ? 'liked' : ''}`}
						onClick={() => onLike(msg.id)}
						disabled={!currentUserId}
						title={isLikedByCurrentUser ? 'Bỏ thích' : 'Thích'}
					>
						<Heart size={14} fill={isLikedByCurrentUser ? 'currentColor' : 'none'} />
						{likeCount > 0 && <span className="like-count">{likeCount}</span>}
					</button>
					<button
						type="button"
						className="action-button reply-button"
						onClick={() => onReply(msg.id, msg.userName)}
						disabled={!currentUserId}
						title="Trả lời"
					>
						<Reply size={14} />
						<span>Trả lời</span>
					</button>

					{onReport && !isOwnMessage && (
						<button
							type="button"
							className="action-button report-button"
							onClick={() => onReport(msg.id)}
							disabled={!currentUserId}
							title="Báo cáo vi phạm"
						>
							<Flag size={13} />
						</button>
					)}

					{onDelete && isOwnMessage && (
						<div className="delete-action-wrapper">
							{isConfirmingDelete ? (
								<div className="delete-confirm-group">
									<button
										type="button"
										className="action-button delete-confirm-btn"
										onClick={handleConfirmDelete}
										disabled={isDeleting}
									>
										{isDeleting ? 'Đang xoá...' : 'Xoá'}
									</button>
									<button
										type="button"
										className="action-button delete-cancel-btn"
										onClick={() => setIsConfirmingDelete(false)}
										disabled={isDeleting}
									>
										Huỷ
									</button>
								</div>
							) : (
								<button
									type="button"
									className="action-button delete-button"
									onClick={() => setIsConfirmingDelete(true)}
									title="Xoá tin nhắn"
								>
									<Trash2 size={13} />
								</button>
							)}
						</div>
					)}
				</div>
			</div>
		</div>
	);
};

export default ChatMessage;
