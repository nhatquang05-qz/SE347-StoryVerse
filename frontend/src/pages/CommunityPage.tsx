import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import CreatePost from '../components/community/CreatePost';
import PostItem from '../components/community/PostItem';
import CommentSection from '../components/community/CommentSection';
import ReportModal from '../components/community/ReportModal';
import UserDetailModal from '../components/common/UserDetailModal';
import ConfirmModal from '../components/popups/ConfirmModal';
import CommunitySidebarLeft from '../components/community/CommunitySidebarLeft';
import CommunitySidebarRight from '../components/community/CommunitySidebarRight';
import { FiClock, FiTrendingUp, FiInbox, FiHeart, FiHash, FiX } from 'react-icons/fi';
import type { HashtagItem, Post } from '../types/community';
import { normalizeHashtag } from '../utils/hashtagUtils';
import '../assets/styles/CommunityModern.css';

const CommunityPage: React.FC = () => {
	const { currentUser, token, openLoginRequest } = useAuth();
	const { showToast } = useToast();
	const API_URL = import.meta.env.VITE_API_BASE_URL || '/api';

	const [posts, setPosts] = useState<Post[]>([]);
	const [loading, setLoading] = useState(true);
	const [newPostContent, setNewPostContent] = useState('');
	const [newPostImage, setNewPostImage] = useState<string | null>(null);
	const [isUploadingPostImg, setIsUploadingPostImg] = useState(false);
	const [activeCommentPostId, setActiveCommentPostId] = useState<number | null>(null);
	const [commentContent, setCommentContent] = useState('');
	const [commentImage, setCommentImage] = useState<string | null>(null);
	const [commentSticker, setCommentSticker] = useState<string | null>(null);
	const [isUploadingCommentImg, setIsUploadingCommentImg] = useState(false);
	const [showStickerPicker, setShowStickerPicker] = useState<number | null>(null);
	const [replyingToCommentId, setReplyingToCommentId] = useState<number | null>(null);
	const [activeMenuId, setActiveMenuId] = useState<{
		id: number;
		type: 'post' | 'comment';
	} | null>(null);
	const [showReportModal, setShowReportModal] = useState(false);
	const [reportTarget, setReportTarget] = useState<{
		id: number;
		type: 'post' | 'comment';
	} | null>(null);
	const [reportReason, setReportReason] = useState('');
	const [selectedUserProfileId, setSelectedUserProfileId] = useState<string | null>(null);
	const [isUserModalOpen, setIsUserModalOpen] = useState(false);
	const [deleteTarget, setDeleteTarget] = useState<{
		id: number;
		type: 'post' | 'comment';
		parentId?: number;
	} | null>(null);

	const [feedFilter, setFeedFilter] = useState<'new' | 'activity'>('new');

	const [likedOnly, setLikedOnly] = useState(false);
	const [selectedTag, setSelectedTag] = useState<string | null>(null);
	const [trendingTags, setTrendingTags] = useState<HashtagItem[]>([]);
	const pendingLikes = useRef(new Set<number>());

	const handleUserClick = (userId: string) => {
		setSelectedUserProfileId(userId);
		setIsUserModalOpen(true);
	};

	const fetchTrendingTags = async () => {
		try {
			const res = await fetch(`${API_URL}/hashtags/trending?limit=10`);
			if (res.ok) {
				const data = await res.json();
				setTrendingTags(Array.isArray(data) ? data : []);
			}
		} catch (error) {
			console.error('Error fetching trending hashtags:', error);
		}
	};

	const handleSelectTag = (tagName: string) => {
		const cleaned = tagName.trim().replace(/^#+/, '');
		if (!cleaned) return;
		setSelectedTag((prev) =>
			prev && normalizeHashtag(prev) === normalizeHashtag(cleaned) ? null : cleaned,
		);
	};

	useEffect(() => {
		fetchTrendingTags();
	}, []);

	useEffect(() => {
		fetchPosts(selectedTag);
		const handleClickOutside = (event: MouseEvent) => {
			const target = event.target as Element;
			if (!target.closest('.post-options-menu') && !target.closest('.btn-options')) {
				setActiveMenuId(null);
			}
			if (!target.closest('.sticker-popover') && !target.closest('.sticker-toggle-btn')) {
				setShowStickerPicker(null);
			}
		};
		document.addEventListener('mousedown', handleClickOutside);
		return () => document.removeEventListener('mousedown', handleClickOutside);
	}, [token, selectedTag]);

	const fetchPosts = async (tagFilter: string | null = selectedTag) => {
		setLoading(true);
		try {
			const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};
			const query = tagFilter ? `?tag=${encodeURIComponent(tagFilter)}` : '';
			const res = await fetch(`${API_URL}/posts${query}`, { headers });
			if (res.ok) {
				const data = await res.json();
				setPosts(Array.isArray(data) ? data : []);
			} else {
				setPosts([]);
			}
		} catch (error) {
			console.error('Error fetching posts:', error);
			setPosts([]);
		} finally {
			setLoading(false);
		}
	};

	const uploadToCloudinary = async (
		file: File,
		uploadType: 'community_post' | 'community_comment',
	): Promise<string | null> => {
		const formData = new FormData();
		formData.append('image', file);
		formData.append('uploadType', uploadType);
		try {
			const res = await fetch(`${API_URL}/upload`, {
				method: 'POST',
				headers: { Authorization: `Bearer ${token}` },
				body: formData,
			});
			if (res.ok) {
				const data = await res.json();
				return data.imageUrl;
			} else {
				const errorData = await res.json();
				showToast(errorData.error || 'Upload ảnh thất bại', 'error');
				return null;
			}
		} catch (error) {
			console.error(error);
			showToast('Lỗi kết nối khi upload', 'error');
			return null;
		}
	};

	const handleFileUpload = async (
		e: React.ChangeEvent<HTMLInputElement>,
		type: 'post' | 'comment',
	) => {
		const file = e.target.files?.[0];
		if (!file) return;
		e.target.value = '';
		if (type === 'post') {
			setIsUploadingPostImg(true);
			const url = await uploadToCloudinary(file, 'community_post');
			if (url) setNewPostImage(url);
			setIsUploadingPostImg(false);
		} else {
			setIsUploadingCommentImg(true);
			const url = await uploadToCloudinary(file, 'community_comment');
			if (url) setCommentImage(url);
			setIsUploadingCommentImg(false);
		}
	};

	const handleCreatePost = async () => {
		if (!newPostContent.trim() && !newPostImage) return;
		if (isUploadingPostImg) {
			showToast('Đang tải ảnh lên, vui lòng chờ...', 'warning');
			return;
		}
		try {
			const headers: HeadersInit = token
				? { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
				: { 'Content-Type': 'application/json' };
			const res = await fetch(`${API_URL}/posts`, {
				method: 'POST',
				headers: headers,
				body: JSON.stringify({ content: newPostContent, imageUrl: newPostImage }),
			});
			if (res.ok) {
				const newPost: Post = await res.json();
				const normalizedSelected = selectedTag ? normalizeHashtag(selectedTag) : null;
				const matchesSelectedTag =
					!normalizedSelected ||
					Boolean(
						newPost.hashtags?.some((tag) => tag.normalizedName === normalizedSelected),
					);

				if (matchesSelectedTag) {
					setPosts((prev) => [newPost, ...prev]);
				} else {
					setSelectedTag(null);
				}

				setNewPostContent('');
				setNewPostImage(null);
				fetchTrendingTags();
				showToast('Đăng bài thành công!', 'success');
			} else {
				showToast('Đăng bài thất bại', 'error');
			}
		} catch (error) {
			showToast('Lỗi kết nối', 'error');
		}
	};

	const handlePostLike = async (post: Post) => {
		if (!token) {
			openLoginRequest();
			return;
		}
		if (pendingLikes.current.has(post.id)) return;
		pendingLikes.current.add(post.id);
		try {
			const res = await fetch(`${API_URL}/posts/${post.id}/like`, {
				method: 'POST',
				headers: { Authorization: `Bearer ${token}` },
			});
			if (!res.ok) throw new Error('Like failed');
			const data = await res.json();
			setPosts((prev) =>
				prev.map((p) =>
					p.id === post.id
						? {
								...p,
								isLiked: data.isLiked,
								likeCount: Number(data.likeCount),
								lastActivityAt: data.lastActivityAt,
							}
						: p,
				),
			);
		} catch {
			showToast('Không thể cập nhật lượt thích. Vui lòng thử lại.', 'error');
		} finally {
			pendingLikes.current.delete(post.id);
		}
	};

	const handleDeletePostClick = (id: number) => {
		setDeleteTarget({ id, type: 'post' });
		setActiveMenuId(null);
	};

	const handleDeleteCommentClick = (postId: number, commentId: number) => {
		setDeleteTarget({ id: commentId, type: 'comment', parentId: postId });
		setActiveMenuId(null);
	};

	const handleConfirmDelete = async () => {
		if (!deleteTarget || !token) return;
		const { id, type, parentId } = deleteTarget;
		const headers: HeadersInit = { Authorization: `Bearer ${token}` };
		try {
			if (type === 'post') {
				const res = await fetch(`${API_URL}/posts/${id}`, {
					method: 'DELETE',
					headers: headers,
				});
				if (res.ok) {
					setPosts((prev) => prev.filter((p) => p.id !== id));
					fetchTrendingTags();
					showToast('Đã xoá bài viết', 'success');
				} else {
					showToast('Không thể xoá bài viết', 'error');
				}
			} else if (type === 'comment' && parentId) {
				const res = await fetch(`${API_URL}/posts/comments/${id}`, {
					method: 'DELETE',
					headers: headers,
				});
				if (res.ok) {
					setPosts((prev) =>
						prev.map((p) => {
							if (p.id === parentId && p.comments) {
								return {
									...p,
									commentCount: p.commentCount - 1,
									comments: p.comments.filter((c) => c.id !== id),
								};
							}
							return p;
						}),
					);
					showToast('Đã xoá bình luận', 'success');
				} else {
					showToast('Không thể xoá bình luận', 'error');
				}
			}
		} catch (e) {
			showToast('Lỗi khi xóa', 'error');
		}
		setDeleteTarget(null);
	};

	const toggleComments = async (postId: number) => {
		if (activeCommentPostId === postId) {
			setActiveCommentPostId(null);
			setReplyingToCommentId(null);
			setCommentContent('');
			setCommentImage(null);
			setCommentSticker(null);
			setShowStickerPicker(null);
		} else {
			setActiveCommentPostId(postId);
			const post = posts.find((p) => p.id === postId);
			if (!post?.comments) {
				try {
					const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};
					const res = await fetch(`${API_URL}/posts/${postId}/comments`, { headers });
					if (res.ok) {
						const comments = await res.json();
						setPosts((prev) =>
							prev.map((p) => (p.id === postId ? { ...p, comments } : p)),
						);
					}
				} catch (error) {
					console.error(error);
				}
			}
		}
	};

	const handleSendComment = async (postId: number) => {
		if (!token) {
			openLoginRequest();
			return;
		}
		if (!commentContent.trim() && !commentImage && !commentSticker) return;
		if (isUploadingCommentImg) return;
		try {
			const body = {
				content: commentContent,
				imageUrl: commentImage,
				stickerUrl: commentSticker,
				parentId: replyingToCommentId,
			};
			const headers: HeadersInit = {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${token}`,
			};
			const res = await fetch(`${API_URL}/posts/${postId}/comments`, {
				method: 'POST',
				headers: headers,
				body: JSON.stringify(body),
			});
			if (res.ok) {
				const newComment = await res.json();
				setPosts((prev) =>
					prev.map((p) => {
						if (p.id === postId) {
							return {
								...p,
								commentCount: p.commentCount + 1,
								lastActivityAt: newComment.createdAt,
								comments: [...(p.comments || []), newComment],
							};
						}
						return p;
					}),
				);
				setCommentContent('');
				setCommentImage(null);
				setCommentSticker(null);
				setShowStickerPicker(null);
				setReplyingToCommentId(null);
			}
		} catch (error) {
			showToast('Lỗi gửi bình luận', 'error');
		}
	};

	const handleCommentLike = async (postId: number, commentId: number) => {
		if (!token) {
			openLoginRequest();
			return;
		}
		setPosts((prev) =>
			prev.map((p) => {
				if (p.id === postId && p.comments) {
					return {
						...p,
						comments: p.comments.map((c) => {
							if (c.id === commentId) {
								return {
									...c,
									isLiked: !c.isLiked,
									likeCount: c.isLiked ? c.likeCount - 1 : c.likeCount + 1,
								};
							}
							return c;
						}),
					};
				}
				return p;
			}),
		);
		try {
			await fetch(`${API_URL}/posts/comments/${commentId}/like`, {
				method: 'POST',
				headers: { Authorization: `Bearer ${token}` },
			});
		} catch (e) {
			console.error(e);
		}
	};

	const handleOpenReport = (id: number, type: 'post' | 'comment') => {
		if (!token) {
			openLoginRequest();
			return;
		}
		setReportReason('');
		setReportTarget({ id, type });
		setShowReportModal(true);
		setActiveMenuId(null);
	};

	const submitReport = async () => {
		if (!reportTarget || !token) return;
		const url =
			reportTarget.type === 'post'
				? `${API_URL}/posts/${reportTarget.id}/report`
				: `${API_URL}/posts/comments/${reportTarget.id}/report`;
		try {
			const res = await fetch(url, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
				body: JSON.stringify({ reason: reportReason }),
			});
			if (res.ok) {
				showToast('Cảm ơn bạn đã báo cáo. Chúng tôi sẽ xem xét.', 'success');
				setShowReportModal(false);
				setReportTarget(null);
			} else {
				showToast('Gửi báo cáo thất bại', 'error');
			}
		} catch (error) {
			showToast('Lỗi kết nối', 'error');
		}
	};

	const sortedPosts = posts
		.filter((p) => !likedOnly || (!!token && p.isLiked))
		.sort((a, b) => {
			const timeA = feedFilter === 'activity' ? a.lastActivityAt || a.createdAt : a.createdAt;
			const timeB = feedFilter === 'activity' ? b.lastActivityAt || b.createdAt : b.createdAt;
			return new Date(timeB).getTime() - new Date(timeA).getTime() || b.id - a.id;
		});

	return (
		<div className="comm-layout">
			{}
			<CommunitySidebarLeft
				likedOnly={likedOnly}
				onToggleLiked={() => setLikedOnly((value) => !value)}
			/>

			{}
			<main className="comm-feed">
				{}
				<div className="comm-filter-bar">
					<button
						className={`comm-filter-btn ${likedOnly ? 'active' : ''}`}
						aria-pressed={likedOnly}
						onClick={() => {
							if (!token) {
								openLoginRequest();
								return;
							}
							setLikedOnly((value) => !value);
						}}
					>
						<FiHeart /> {likedOnly ? 'Đã thích · Bỏ lọc' : 'Đã thích'}
					</button>
					<button
						className={`comm-filter-btn ${feedFilter === 'new' ? 'active' : ''}`}
						onClick={() => setFeedFilter('new')}
					>
						<FiClock /> Mới Nhất
					</button>
					<button
						className={`comm-filter-btn ${feedFilter === 'activity' ? 'active' : ''}`}
						onClick={() => setFeedFilter('activity')}
					>
						<FiTrendingUp /> Hoạt động gần đây
					</button>
				</div>

				{trendingTags.length > 0 && (
					<div className="comm-mobile-trending">
						<span className="comm-mobile-trending-label">
							<FiTrendingUp size={14} /> Đang thịnh hành:
						</span>
						<div className="comm-mobile-trending-list">
							{trendingTags.slice(0, 6).map((tag) => {
								const isActive =
									selectedTag !== null &&
									normalizeHashtag(selectedTag) === tag.normalizedName;
								return (
									<button
										key={tag.id}
										type="button"
										className={`comm-tag ${isActive ? 'active' : ''}`}
										onClick={() => handleSelectTag(tag.name)}
									>
										<FiHash size={12} /> {tag.name}
										<span className="comm-tag-count">{tag.postCount}</span>
									</button>
								);
							})}
						</div>
					</div>
				)}

				{selectedTag && (
					<div className="comm-active-tag-banner">
						<span className="comm-active-tag-text">
							<FiHash /> Đang xem chủ đề <strong>#{selectedTag}</strong> (
							{sortedPosts.length} bài viết)
						</span>
						<button
							type="button"
							className="comm-clear-tag-btn"
							onClick={() => setSelectedTag(null)}
						>
							<FiX size={14} /> Bỏ lọc
						</button>
					</div>
				)}

				{currentUser && (
					<CreatePost
						currentUser={currentUser}
						content={newPostContent}
						setContent={setNewPostContent}
						image={newPostImage}
						setImage={setNewPostImage}
						isUploading={isUploadingPostImg}
						onUpload={(e) => handleFileUpload(e, 'post')}
						onSubmit={handleCreatePost}
						onShowStickerToast={() =>
							showToast('Tính năng sticker cho bài đăng sắp ra mắt!', 'info')
						}
					/>
				)}

				{loading ? (
					<div
						style={{
							textAlign: 'center',
							padding: 40,
							color: 'var(--clr-text-secondary)',
						}}
					>
						Đang tải bảng tin...
					</div>
				) : sortedPosts.length > 0 ? (
					sortedPosts.map((post) => (
						<div
							key={post.id}
							className="comm-card"
							style={{
								padding: 0,
								overflow: 'hidden',
								border: '1px solid var(--clr-border-light)',
							}}
						>
							<PostItem
								post={post}
								currentUser={currentUser}
								onLike={handlePostLike}
								onToggleComments={toggleComments}
								onDelete={handleDeletePostClick}
								onReport={(id) => handleOpenReport(id, 'post')}
								onUserClick={handleUserClick}
								onHashtagClick={handleSelectTag}
								activeMenuId={activeMenuId}
								setActiveMenuId={setActiveMenuId}
							>
								{activeCommentPostId === post.id && (
									<CommentSection
										post={post}
										currentUser={currentUser}
										commentContent={commentContent}
										setCommentContent={setCommentContent}
										commentImage={commentImage}
										setCommentImage={setCommentImage}
										commentSticker={commentSticker}
										setCommentSticker={setCommentSticker}
										isUploading={isUploadingCommentImg}
										onUpload={(e) => handleFileUpload(e, 'comment')}
										showStickerPicker={showStickerPicker === post.id}
										setShowStickerPicker={(show) =>
											setShowStickerPicker(show ? post.id : null)
										}
										replyingToCommentId={replyingToCommentId}
										setReplyingToCommentId={setReplyingToCommentId}
										onSend={handleSendComment}
										onLikeComment={handleCommentLike}
										onDeleteComment={handleDeleteCommentClick}
										onReportComment={(id) => handleOpenReport(id, 'comment')}
										onUserClick={handleUserClick}
										activeMenuId={activeMenuId}
										setActiveMenuId={setActiveMenuId}
									/>
								)}
							</PostItem>
						</div>
					))
				) : (
					<div className="comm-empty-state">
						<FiInbox className="comm-empty-icon" />
						<h3>
							{selectedTag
								? `Chưa có bài viết nào với #${selectedTag}.`
								: likedOnly
									? 'Chưa có bài viết đã thích.'
									: 'Chưa có bài đăng nào.'}
						</h3>
						<p>
							{selectedTag
								? 'Hãy đăng bài kèm thẻ này để mở đầu cuộc thảo luận!'
								: likedOnly
									? 'Các bài viết bạn thích sẽ xuất hiện ở đây.'
									: 'Hãy là người đầu tiên chia sẻ suy nghĩ của bạn!'}
						</p>
					</div>
				)}
			</main>

			{}
			<CommunitySidebarRight
				trendingTags={trendingTags}
				selectedTag={selectedTag}
				onSelectTag={handleSelectTag}
			/>

			{}
			<ReportModal
				isOpen={showReportModal}
				targetType={reportTarget?.type}
				reason={reportReason}
				setReason={setReportReason}
				onClose={() => setShowReportModal(false)}
				onSubmit={submitReport}
			/>

			<ConfirmModal
				isOpen={!!deleteTarget}
				title={deleteTarget?.type === 'post' ? 'Xóa bài viết?' : 'Xóa bình luận?'}
				message="Hành động này không thể hoàn tác."
				confirmText="Xóa"
				cancelText="Hủy"
				isDestructive={true}
				onClose={() => setDeleteTarget(null)}
				onConfirm={handleConfirmDelete}
			/>

			<UserDetailModal
				userId={selectedUserProfileId}
				isOpen={isUserModalOpen}
				onClose={() => setIsUserModalOpen(false)}
			/>
		</div>
	);
};

export default CommunityPage;
