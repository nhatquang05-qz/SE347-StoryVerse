import React, { useEffect, useMemo, useRef, useState } from 'react';
import { type User } from '../../types/userTypes';
import type { HashtagItem, HashtagSuggestResponse } from '../../types/community';
import {
	getActiveHashtagAtCursor,
	replaceActiveHashtag,
	type ActiveHashtagMatch,
} from '../../utils/hashtagUtils';
import { FiHash, FiImage, FiPlusCircle, FiSend, FiSmile, FiX } from 'react-icons/fi';
import '../../assets/styles/CreatePost.css';
import defaultAvatar from '../../assets/images/defaultAvatar.webp';

const API_URL = import.meta.env.VITE_API_BASE_URL || '/api';

interface CreatePostProps {
	currentUser: User;
	content: string;
	setContent: (content: string) => void;
	image: string | null;
	setImage: (image: string | null) => void;
	isUploading: boolean;
	onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
	onSubmit: () => void;
	onShowStickerToast?: () => void;
}

interface DropdownOption {
	key: string;
	name: string;
	postCount: number;
	isNew: boolean;
}

const CreatePost: React.FC<CreatePostProps> = ({
	currentUser,
	content,
	setContent,
	image,
	setImage,
	isUploading,
	onUpload,
	onSubmit,
	onShowStickerToast,
}) => {
	const fileInputRef = useRef<HTMLInputElement>(null);
	const textareaRef = useRef<HTMLTextAreaElement>(null);
	const wrapperRef = useRef<HTMLDivElement>(null);

	const [activeMatch, setActiveMatch] = useState<ActiveHashtagMatch | null>(null);
	const [suggestions, setSuggestions] = useState<HashtagItem[]>([]);
	const [exactMatch, setExactMatch] = useState(false);
	const [isLoadingTags, setIsLoadingTags] = useState(false);
	const [highlightedIndex, setHighlightedIndex] = useState(0);

	const dropdownOptions = useMemo<DropdownOption[]>(() => {
		if (!activeMatch) return [];
		const list: DropdownOption[] = suggestions.map((tag) => ({
			key: `tag-${tag.id}`,
			name: tag.name,
			postCount: tag.postCount,
			isNew: false,
		}));
		if (activeMatch.query.length > 0 && !exactMatch) {
			list.push({
				key: `new-${activeMatch.query.toLowerCase()}`,
				name: activeMatch.query,
				postCount: 0,
				isNew: true,
			});
		}
		return list;
	}, [activeMatch, suggestions, exactMatch]);

	const syncActiveHashtag = (value: string, cursorPos: number | null) => {
		if (cursorPos === null) {
			setActiveMatch(null);
			return;
		}
		const match = getActiveHashtagAtCursor(value, cursorPos);
		setActiveMatch(match);
		setHighlightedIndex(0);
	};

	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
				setActiveMatch(null);
			}
		};
		document.addEventListener('mousedown', handleClickOutside);
		return () => document.removeEventListener('mousedown', handleClickOutside);
	}, []);

	useEffect(() => {
		if (!activeMatch) {
			setSuggestions([]);
			setExactMatch(false);
			setIsLoadingTags(false);
			return;
		}

		const controller = new AbortController();
		const timer = window.setTimeout(async () => {
			setIsLoadingTags(true);
			try {
				const res = await fetch(
					`${API_URL}/hashtags/suggest?q=${encodeURIComponent(activeMatch.query)}&limit=8`,
					{ signal: controller.signal },
				);
				if (res.ok) {
					const data: HashtagSuggestResponse = await res.json();
					setSuggestions(Array.isArray(data.suggestions) ? data.suggestions : []);
					setExactMatch(Boolean(data.exactMatch));
				} else {
					setSuggestions([]);
					setExactMatch(false);
				}
			} catch (err) {
				if ((err as Error).name !== 'AbortError') {
					setSuggestions([]);
					setExactMatch(false);
				}
			} finally {
				setIsLoadingTags(false);
			}
		}, 160);

		return () => {
			window.clearTimeout(timer);
			controller.abort();
		};
	}, [activeMatch?.query]);

	const handleSelectHashtag = (tagName: string) => {
		if (!activeMatch) return;
		const { nextText, nextCursor } = replaceActiveHashtag(content, activeMatch, tagName);
		setContent(nextText);
		setActiveMatch(null);
		setHighlightedIndex(0);

		window.requestAnimationFrame(() => {
			const el = textareaRef.current;
			if (!el) return;
			el.focus();
			el.setSelectionRange(nextCursor, nextCursor);
			el.style.height = 'auto';
			el.style.height = `${el.scrollHeight}px`;
		});
	};

	const handleInsertHashTrigger = () => {
		const el = textareaRef.current;
		const cursorPos = el?.selectionStart ?? content.length;
		const before = content.slice(0, cursorPos);
		const after = content.slice(cursorPos);
		const needsLeadingSpace = before.length > 0 && !/\s$/.test(before);
		const insertion = `${needsLeadingSpace ? ' ' : ''}#`;
		const nextText = `${before}${insertion}${after}`;
		const nextCursor = before.length + insertion.length;

		setContent(nextText);
		syncActiveHashtag(nextText, nextCursor);

		window.requestAnimationFrame(() => {
			if (!el) return;
			el.focus();
			el.setSelectionRange(nextCursor, nextCursor);
		});
	};

	const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
		if (activeMatch) {
			if (e.key === 'ArrowDown' && dropdownOptions.length > 0) {
				e.preventDefault();
				setHighlightedIndex((prev) => (prev + 1) % dropdownOptions.length);
				return;
			}
			if (e.key === 'ArrowUp' && dropdownOptions.length > 0) {
				e.preventDefault();
				setHighlightedIndex(
					(prev) => (prev - 1 + dropdownOptions.length) % dropdownOptions.length,
				);
				return;
			}
			if ((e.key === 'Enter' || e.key === 'Tab') && dropdownOptions.length > 0) {
				e.preventDefault();
				const selected = dropdownOptions[highlightedIndex] || dropdownOptions[0];
				if (selected) {
					handleSelectHashtag(selected.name);
				}
				return;
			}
			if (e.key === 'Escape') {
				e.preventDefault();
				setActiveMatch(null);
				return;
			}
		}

		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			setActiveMatch(null);
			onSubmit();
		}
	};

	const handleSubmitClick = () => {
		setActiveMatch(null);
		onSubmit();
	};

	return (
		<div className="create-post-card">
			<div className="crp-header">
				<img
					src={currentUser.avatarUrl || defaultAvatar}
					alt="User Avatar"
					className="crp-avatar"
					onError={(e) => {
						e.currentTarget.src = defaultAvatar;
					}}
				/>
				<div className="crp-input-wrapper" ref={wrapperRef}>
					<textarea
						ref={textareaRef}
						className="crp-textarea"
						placeholder={`Bạn đang nghĩ gì, ${currentUser.fullName}? Gõ # để gắn thẻ chủ đề...`}
						value={content}
						onChange={(e) => {
							const value = e.target.value;
							setContent(value);
							syncActiveHashtag(value, e.target.selectionStart);
						}}
						onClick={(e) =>
							syncActiveHashtag(
								e.currentTarget.value,
								e.currentTarget.selectionStart,
							)
						}
						onKeyUp={(e) => {
							if (
								e.key === 'ArrowLeft' ||
								e.key === 'ArrowRight' ||
								e.key === 'Home' ||
								e.key === 'End'
							) {
								syncActiveHashtag(
									e.currentTarget.value,
									e.currentTarget.selectionStart,
								);
							}
						}}
						onKeyDown={handleKeyDown}
						rows={1}
						style={{ height: 'auto', minHeight: '40px' }}
						onInput={(e) => {
							e.currentTarget.style.height = 'auto';
							e.currentTarget.style.height = `${e.currentTarget.scrollHeight}px`;
						}}
					/>

					{activeMatch && (
						<div className="crp-hashtag-dropdown" role="listbox" aria-label="Gợi ý hashtag">
							<div className="crp-hashtag-dropdown-header">
								<span>
									{activeMatch.query
										? `Gợi ý cho #${activeMatch.query}`
										: 'Hashtag phổ biến'}
								</span>
								{isLoadingTags && <span className="crp-hashtag-loading">Đang tìm...</span>}
							</div>

							{dropdownOptions.length > 0 ? (
								<div className="crp-hashtag-list">
									{dropdownOptions.map((option, index) => (
										<button
											key={option.key}
											type="button"
											role="option"
											aria-selected={index === highlightedIndex}
											className={`crp-hashtag-option ${
												index === highlightedIndex ? 'active' : ''
											} ${option.isNew ? 'is-new' : ''}`}
											onMouseDown={(e) => {
												e.preventDefault();
												handleSelectHashtag(option.name);
											}}
											onMouseEnter={() => setHighlightedIndex(index)}
										>
											<span className="crp-hashtag-option-left">
												{option.isNew ? (
													<FiPlusCircle className="crp-hashtag-option-icon new" />
												) : (
													<FiHash className="crp-hashtag-option-icon" />
												)}
												<span className="crp-hashtag-name">#{option.name}</span>
											</span>
											<span className="crp-hashtag-meta">
												{option.isNew ? (
													<span className="crp-hashtag-new-badge">
														Thẻ mới · Bài viết đầu tiên
													</span>
												) : (
													`${option.postCount.toLocaleString('vi-VN')} bài viết`
												)}
											</span>
										</button>
									))}
								</div>
							) : (
								!isLoadingTags && (
									<div className="crp-hashtag-empty">
										Nhập tên chủ đề để tạo hashtag đầu tiên (ví dụ: #ReviewTruyen)
									</div>
								)
							)}
						</div>
					)}
				</div>
			</div>

			{image && (
				<div className="crp-image-preview">
					<img src={image} alt="Preview" />
					<button className="crp-remove-img" onClick={() => setImage(null)}>
						<FiX />
					</button>
				</div>
			)}

			<div className="crp-footer">
				<div className="crp-actions">
					<button
						type="button"
						className="crp-action-btn"
						onClick={() => fileInputRef.current?.click()}
						disabled={isUploading}
					>
						<FiImage className="crp-icon" />
						<span>Ảnh/Video</span>
					</button>
					<input
						type="file"
						hidden
						ref={fileInputRef}
						accept="image/*"
						onChange={onUpload}
					/>

					<button
						type="button"
						className="crp-action-btn crp-hashtag-trigger"
						onClick={handleInsertHashTrigger}
					>
						<FiHash className="crp-icon" />
						<span>Hashtag</span>
					</button>

					<button type="button" className="crp-action-btn" onClick={onShowStickerToast}>
						<FiSmile className="crp-icon" />
						<span>Cảm xúc</span>
					</button>
				</div>

				<button
					type="button"
					className="crp-submit-btn"
					onClick={handleSubmitClick}
					disabled={(!content.trim() && !image) || isUploading}
				>
					<FiSend /> Đăng
				</button>
			</div>
		</div>
	);
};

export default CreatePost;
