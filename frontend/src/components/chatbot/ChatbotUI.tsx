import React, { useState, useRef, useEffect, useCallback, type FormEvent, type WheelEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Send, Sparkles, Loader2, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import { getBotResponse, type ChatHistory } from './ChatbotLogic';
import chatbotIcon from '../../assets/images/chatbot-icon.avif';
import '../../assets/styles/Chatbot.css';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { sanitizeHtml } from '../../utils/htmlSanitizer';

interface SuggestionItem {
	label: string;
	prompt: string;
}

const SUGGESTION_QUESTIONS: SuggestionItem[] = [
	{ label: '👥 Phòng đọc chung', prompt: 'Cách tạo và dùng phòng đọc chung (Read Party)?' },
	{ label: '⚙️ Mẹo trang đọc truyện', prompt: 'Trang đọc truyện có những tính năng gì hay?' },
	{ label: '🔥 Top truyện hot', prompt: 'Top truyện hot nhất hiện tại?' },
	{ label: '💎 Nạp xu thế nào?', prompt: 'Làm sao để nạp xu?' },
	{ label: '📚 Các thể loại', prompt: 'Web có những thể loại gì?' },
	{ label: '🔐 Đổi mật khẩu', prompt: 'Tôi muốn đổi mật khẩu' },
	{ label: '🎁 Thưởng hàng ngày', prompt: 'Nhận thưởng hàng ngày ở đâu?' },
];

const TOKEN_STORAGE_KEY = 'storyverse_token';
const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const formatTime = (): string =>
	new Date().toLocaleTimeString('vi-VN', {
		hour: '2-digit',
		minute: '2-digit',
	});

const createInitialMessage = (): ChatHistory => ({
	role: 'model',
	parts: '<p>Chào bạn nha! ✨ Mình là <strong>Storia</strong>, bé trợ lý dễ thương của nhà <strong>StoryVerse</strong> nè~ Bạn muốn tìm truyện hay hay cần hướng dẫn dùng web thì cứ hỏi mình nhé! 📚💖</p>',
	timestamp: formatTime(),
});

const ChatbotUI: React.FC = () => {
	const [isOpen, setIsOpen] = useState(false);
	const [showWelcome, setShowWelcome] = useState(true);
	const [isHovered, setIsHovered] = useState(false);
	const [input, setInput] = useState('');
	const [messages, setMessages] = useState<ChatHistory[]>(() => [createInitialMessage()]);
	const [isLoading, setIsLoading] = useState(false);
	const [canScrollLeft, setCanScrollLeft] = useState(false);
	const [canScrollRight, setCanScrollRight] = useState(false);
	const chatEndRef = useRef<HTMLDivElement>(null);
	const inputRef = useRef<HTMLInputElement>(null);
	const suggestionsRef = useRef<HTMLDivElement>(null);

	const { currentUser } = useAuth();
	const { showToast } = useToast();

	const updateSuggestionsScrollState = useCallback(() => {
		const el = suggestionsRef.current;
		if (!el) return;
		setCanScrollLeft(el.scrollLeft > 4);
		setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
	}, []);

	useEffect(() => {
		chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
	}, [messages, isOpen, isLoading]);

	useEffect(() => {
		if (isOpen) {
			setShowWelcome(false);
			setTimeout(() => {
				inputRef.current?.focus();
				updateSuggestionsScrollState();
			}, 200);
		}
	}, [isOpen, updateSuggestionsScrollState]);

	useEffect(() => {
		if (!isOpen || isLoading) return;
		const frameId = requestAnimationFrame(updateSuggestionsScrollState);
		window.addEventListener('resize', updateSuggestionsScrollState);
		return () => {
			cancelAnimationFrame(frameId);
			window.removeEventListener('resize', updateSuggestionsScrollState);
		};
	}, [isOpen, isLoading, updateSuggestionsScrollState]);

	const handleScrollSuggestions = (direction: 'left' | 'right') => {
		const el = suggestionsRef.current;
		if (!el) return;
		const offset = direction === 'left' ? -180 : 180;
		el.scrollBy({ left: offset, behavior: 'smooth' });
	};

	const handleSuggestionsWheel = (e: WheelEvent<HTMLDivElement>) => {
		const el = suggestionsRef.current;
		if (!el || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
		e.preventDefault();
		el.scrollLeft += e.deltaY;
	};

	const handleResetChat = () => {
		if (isLoading) return;
		setMessages([createInitialMessage()]);
	};

	const handleSendMessage = async (messageText: string) => {
		const trimmed = messageText.trim();
		if (!trimmed || isLoading) return;

		if (!currentUser) {
			showToast('Bạn đăng nhập để trò chuyện cùng Storia nha!', 'warning');
			return;
		}

		const token = localStorage.getItem(TOKEN_STORAGE_KEY);
		if (!token) {
			showToast('Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại nhé.', 'error');
			return;
		}

		const userMessage: ChatHistory = {
			role: 'user',
			parts: trimmed,
			timestamp: formatTime(),
		};

		const historySnapshot = [...messages];
		setMessages((prev) => [...prev, userMessage]);
		setInput('');
		setIsLoading(true);

		try {
			const botReplyHtml = await getBotResponse(trimmed, historySnapshot, token);

			const botMessage: ChatHistory = {
				role: 'model',
				parts: botReplyHtml,
				timestamp: formatTime(),
			};
			setMessages((prev) => [...prev, botMessage]);
		} catch (error) {
			console.error('Lỗi Storia:', error);
			const errorMessage: ChatHistory = {
				role: 'model',
				parts: '<p>Hic, Storia đang hơi bận xíu 🥺 Bạn thử lại sau vài giây nha!</p>',
				timestamp: formatTime(),
			};
			setMessages((prev) => [...prev, errorMessage]);
		} finally {
			setIsLoading(false);
		}
	};

	const onSubmit = (e: FormEvent) => {
		e.preventDefault();
		handleSendMessage(input);
	};

	return (
		<div className="chatbot-container">
			<AnimatePresence>
				{!isOpen && (
					<motion.div
						key="storia-toggle"
						className="chatbot-toggle-wrapper"
						initial={{ opacity: 0, scale: 0.85 }}
						animate={{ opacity: 1, scale: 1 }}
						exit={{ opacity: 0, scale: 0.85 }}
						transition={{ duration: 0.25, ease: SMOOTH_EASE }}
						onMouseEnter={() => setIsHovered(true)}
						onMouseLeave={() => setIsHovered(false)}
					>
						{showWelcome && (
							<div className="chatbot-tooltip welcome-tooltip">
								<span>Chào bạn! Storia giúp gì nè? ✨</span>
								<button
									type="button"
									className="tooltip-close-btn"
									aria-label="Đóng lời chào"
									onClick={(e) => {
										e.stopPropagation();
										setShowWelcome(false);
									}}
								>
									<X size={14} />
								</button>
							</div>
						)}

						{!showWelcome && isHovered && (
							<div className="chatbot-tooltip hover-tooltip">
								<span>Chat cùng Storia nha! 💖</span>
							</div>
						)}

						<button
							type="button"
							className="chatbot-toggle-button"
							onClick={() => setIsOpen(true)}
							aria-label="Mở khung chat Storia"
						>
							<img src={chatbotIcon} alt="Storia" />
							<span className="storia-online-dot" aria-hidden="true" />
						</button>
					</motion.div>
				)}
			</AnimatePresence>

			<AnimatePresence>
				{isOpen && (
					<motion.div
						key="storia-window"
						className="chatbot-window"
						initial={{ opacity: 0, scale: 0.92, y: 20 }}
						animate={{ opacity: 1, scale: 1, y: 0 }}
						exit={{ opacity: 0, scale: 0.92, y: 20 }}
						transition={{ duration: 0.28, ease: SMOOTH_EASE }}
					>
						<div className="chatbot-header">
							<div className="chatbot-header-info">
								<div className="chatbot-header-avatar">
									<img src={chatbotIcon} alt="Storia" />
									<span className="header-online-dot" aria-hidden="true" />
								</div>
								<div className="chatbot-header-text">
									<div className="chatbot-header-title-row">
										<h3>Storia</h3>
										<span className="storia-ai-badge">
											<Sparkles size={11} />
											AI
										</span>
									</div>
									<p className="chatbot-header-subtitle">
										Trợ lý bé bỏng của StoryVerse
									</p>
								</div>
							</div>

							<div className="chatbot-header-actions">
								<button
									type="button"
									onClick={handleResetChat}
									className="header-action-btn"
									title="Làm mới cuộc trò chuyện"
									aria-label="Làm mới cuộc trò chuyện"
									disabled={isLoading}
								>
									<RotateCcw size={17} />
								</button>
								<button
									type="button"
									onClick={() => setIsOpen(false)}
									className="header-action-btn"
									title="Đóng khung chat"
									aria-label="Đóng khung chat"
								>
									<X size={20} />
								</button>
							</div>
						</div>

						<div className="chatbot-messages">
							{messages.map((msg, index) => (
								<motion.div
									key={index}
									className={`message ${msg.role}`}
									initial={{ opacity: 0, y: 10 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ duration: 0.22, ease: SMOOTH_EASE }}
								>
									{msg.role === 'model' && (
										<div className="message-avatar">
											<img src={chatbotIcon} alt="Storia" />
										</div>
									)}

									<div className="message-body">
										{msg.role === 'model' && (
											<span className="message-sender-name">Storia ✨</span>
										)}
										{msg.role === 'user' ? (
											<div className="message-content">
												<p>{msg.parts}</p>
											</div>
										) : (
											<div
												className="message-content"
												dangerouslySetInnerHTML={{
													__html: sanitizeHtml(msg.parts),
												}}
											/>
										)}
										{msg.timestamp && (
											<span className="message-time">{msg.timestamp}</span>
										)}
									</div>
								</motion.div>
							))}

							{isLoading && (
								<motion.div
									className="message model"
									initial={{ opacity: 0, y: 8 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ duration: 0.2, ease: SMOOTH_EASE }}
								>
									<div className="message-avatar">
										<img src={chatbotIcon} alt="Storia" />
									</div>
									<div className="message-body">
										<span className="message-sender-name">Storia ✨</span>
										<div className="message-content typing-indicator">
											<span className="typing-dot" />
											<span className="typing-dot" />
											<span className="typing-dot" />
											<span className="typing-label">Đang suy nghĩ...</span>
										</div>
									</div>
								</motion.div>
							)}
							<div ref={chatEndRef} />
						</div>

						<div className="chatbot-input-area">
							{!isLoading && (
								<div
									className={`suggestions-rail${canScrollLeft ? ' has-left' : ''}${canScrollRight ? ' has-right' : ''}`}
								>
									{canScrollLeft && (
										<button
											type="button"
											className="suggestions-nav-btn left"
											onClick={() => handleScrollSuggestions('left')}
											aria-label="Xem gợi ý trước"
										>
											<ChevronLeft size={14} />
										</button>
									)}

									<div
										ref={suggestionsRef}
										className="suggestions-container"
										onScroll={updateSuggestionsScrollState}
										onWheel={handleSuggestionsWheel}
									>
										{SUGGESTION_QUESTIONS.map((item, idx) => (
											<button
												key={idx}
												type="button"
												className="suggestion-chip"
												onClick={() => handleSendMessage(item.prompt)}
											>
												{item.label}
											</button>
										))}
									</div>

									{canScrollRight && (
										<button
											type="button"
											className="suggestions-nav-btn right"
											onClick={() => handleScrollSuggestions('right')}
											aria-label="Xem thêm gợi ý"
										>
											<ChevronRight size={14} />
										</button>
									)}
								</div>
							)}

							<form className="input-form" onSubmit={onSubmit}>
								<input
									ref={inputRef}
									type="text"
									className="chatbot-input"
									placeholder="Hỏi Storia về StoryVerse nhé..."
									value={input}
									onChange={(e) => setInput(e.target.value)}
									maxLength={500}
									disabled={isLoading}
								/>
								<button
									type="submit"
									className="send-btn"
									disabled={isLoading || !input.trim()}
									aria-label="Gửi tin nhắn"
								>
									{isLoading ? (
										<Loader2 size={18} className="storia-spin" />
									) : (
										<Send size={18} />
									)}
								</button>
							</form>
						</div>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
};

export default ChatbotUI;
