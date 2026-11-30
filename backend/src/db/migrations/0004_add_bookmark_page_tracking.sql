-- ============================================================================
-- Migration: 0004_add_bookmark_page_tracking
-- Created:   2026-12-01
-- Description: Bổ sung cột lưu trang đang đọc dở (lastReadPage, totalPages) và index sắp xếp theo thời gian cho user_bookmarks
-- ============================================================================

ALTER TABLE `user_bookmarks`
	ADD COLUMN `lastReadPage` int unsigned NOT NULL DEFAULT '1' AFTER `lastReadChapterId`,
	ADD COLUMN `totalPages` int unsigned NOT NULL DEFAULT '1' AFTER `lastReadPage`,
	ADD KEY `idx_user_bookmarks_user_updated` (`userId`, `updatedAt`);
