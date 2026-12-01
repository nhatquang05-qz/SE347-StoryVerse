import React, { useState, useRef, useEffect } from 'react';
import {
	X,
	Users,
	Copy,
	Check,
	Crown,
	LogOut,
	SendHorizontal,
	PlusCircle,
} from 'lucide-react';

export interface PartyMember {
	socketId: string;
	name: string;
	avatarUrl: string;
	isHost: boolean;
}

export interface PartyState {
	roomCode: string;
	hostSocketId: string;
	comicId: number;
	chapterNumber: number;
	pageNumber: number;
	members: PartyMember[];
}

export interface PartyChatMessage {
	id: string;
	senderId: string;
	userName: string;
	message: string;
	timestamp: string;
}

interface ReadPartyDrawerProps {
	isOpen: boolean;
	onClose: () => void;
	partyState: PartyState | null;
	isHost: boolean;
	partyMessages: PartyChatMessage[];
	onCreateParty: () => void;
	onJoinParty: (roomCode: string) => void;
	onLeaveParty: () => void;
	onSendPartyChat: (message: string) => void;
	onSendReaction: (emoji: string) => void;
}

const PARTY_EMOJIS = ['🔥', '😂', '😱', '❤️', '😭', '👏'];

const ReadPartyDrawer: React.FC<ReadPartyDrawerProps> = ({
	isOpen,
	onClose,
	partyState,
	isHost,
	partyMessages,
	onCreateParty,
	onJoinParty,
	onLeaveParty,
	onSendPartyChat,
	onSendReaction,
}) => {
	const [joinCode, setJoinCode] = useState('');
	const [chatInput, setChatInput] = useState('');
	const [copied, setCopied] = useState(false);
	const chatEndRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (isOpen && chatEndRef.current) {
			chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
		}
	}, [partyMessages, isOpen]);

	if (!isOpen) return null;

	const handleCopyCode = async () => {
		if (!partyState) return;
		try {
			await navigator.clipboard.writeText(partyState.roomCode);
			setCopied(true);
			window.setTimeout(() => setCopied(false), 2000);
		} catch {
			// Bỏ qua nếu trình duyệt không hỗ trợ clipboard
		}
	};

	const handleJoinSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		const cleaned = joinCode.trim().toUpperCase();
		if (!cleaned) return;
		onJoinParty(cleaned);
		setJoinCode('');
	};

	const handleChatSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (!chatInput.trim()) return;
		onSendPartyChat(chatInput);
		setChatInput('');
	};

	return (
		<div className="reader-drawer-backdrop" onClick={onClose}>
			<aside
				className="reader-drawer-panel"
				onClick={(e) => e.stopPropagation()}
				aria-label="Phòng đọc chung"
			>
				<div className="reader-drawer-header">
					<h3>
						<Users size={18} /> Đọc chung (Read Party)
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
					{!partyState ? (
						<div className="reader-party-empty">
							<p className="reader-party-intro">
								Tạo phòng đọc chung để rủ bạn bè cùng xem truyện theo thời gian thực.
								Khi chủ phòng lật trang hoặc chuyển chương, cả phòng sẽ tự động đồng
								bộ theo! (Với chương có phí, thành viên cần mở khóa chương đó trước
								khi vào phòng.)
							</p>

							<button
								type="button"
								className="reader-party-primary-btn"
								onClick={onCreateParty}
							>
								<PlusCircle size={17} />
								<span>Tạo phòng đọc mới</span>
							</button>

							<div className="reader-party-divider">
								<span>hoặc tham gia bằng mã</span>
							</div>

							<form className="reader-party-join-form" onSubmit={handleJoinSubmit}>
								<input
									type="text"
									maxLength={8}
									placeholder="Nhập mã phòng (VD: SV4K9A)"
									value={joinCode}
									onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
								/>
								<button type="submit" disabled={!joinCode.trim()}>
									Vào phòng
								</button>
							</form>
						</div>
					) : (
						<div className="reader-party-active">
							<div className="reader-party-room-card">
								<div>
									<span className="reader-party-code-label">Mã phòng</span>
									<strong className="reader-party-code">
										{partyState.roomCode}
									</strong>
								</div>
								<button
									type="button"
									className="reader-party-copy-btn"
									onClick={() => void handleCopyCode()}
								>
									{copied ? <Check size={14} /> : <Copy size={14} />}
									<span>{copied ? 'Đã copy mã' : 'Copy mã phòng'}</span>
								</button>
							</div>

							<div className="reader-party-sync-badge">
								{isHost
									? 'Bạn là Chủ phòng — trang bạn đọc đang được đồng bộ cho mọi người.'
									: `Đang đồng bộ theo Chủ phòng · Chương ${partyState.chapterNumber} · Trang ${partyState.pageNumber}`}
							</div>

							<div className="reader-party-section">
								<span className="reader-setting-label">
									Thành viên ({partyState.members.length})
								</span>
								<div className="reader-party-members">
									{partyState.members.map((member) => (
										<span key={member.socketId} className="reader-party-member">
											{member.isHost && (
												<Crown size={13} className="reader-host-crown" />
											)}
											<span>{member.name}</span>
										</span>
									))}
								</div>
							</div>

							<div className="reader-party-section">
								<span className="reader-setting-label">Thả cảm xúc cả phòng</span>
								<div className="reader-party-emoji-row">
									{PARTY_EMOJIS.map((emoji) => (
										<button
											key={emoji}
											type="button"
											className="reader-party-emoji-btn"
											onClick={() => onSendReaction(emoji)}
										>
											{emoji}
										</button>
									))}
								</div>
							</div>

							<div className="reader-party-chat-box">
								<div className="reader-party-chat-messages">
									{partyMessages.length === 0 ? (
										<p className="reader-party-chat-empty">
											Chưa có tin nhắn trong phòng. Bắt đầu tám chuyện cùng
											bạn bè nào!
										</p>
									) : (
										partyMessages.map((msg) => (
											<div key={msg.id} className="reader-party-chat-item">
												<div className="reader-party-chat-meta">
													<strong>{msg.userName}</strong>
													<span>{msg.timestamp}</span>
												</div>
												<p>{msg.message}</p>
											</div>
										))
									)}
									<div ref={chatEndRef} />
								</div>

								<form className="reader-party-chat-form" onSubmit={handleChatSubmit}>
									<input
										type="text"
										maxLength={300}
										placeholder="Nhắn tin trong phòng..."
										value={chatInput}
										onChange={(e) => setChatInput(e.target.value)}
									/>
									<button type="submit" disabled={!chatInput.trim()}>
										<SendHorizontal size={15} />
									</button>
								</form>
							</div>
						</div>
					)}
				</div>

				{partyState && (
					<div className="reader-drawer-footer">
						<button
							type="button"
							className="reader-party-leave-btn"
							onClick={onLeaveParty}
						>
							<LogOut size={14} />
							<span>Rời phòng đọc chung</span>
						</button>
						<button
							type="button"
							className="reader-reset-btn"
							onClick={() => void handleCopyCode()}
						>
							<Copy size={14} />
							<span>{copied ? 'Đã sao chép' : 'Sao chép mã'}</span>
						</button>
					</div>
				)}
			</aside>
		</div>
	);
};

export default ReadPartyDrawer;
