-- ============================================================================
-- Migration: 0003_add_scale_indexes
-- Created:   2026-12-01
-- Description: Bổ sung các composite index phục vụ truy vấn phổ biến khi scale
-- ============================================================================

ALTER TABLE `orders`
	ADD KEY `idx_orders_user_created` (`userId`, `createdAt`),
	ADD KEY `idx_orders_status_created` (`status`, `createdAt`);

ALTER TABLE `payment_transactions`
	ADD KEY `idx_payment_tx_user_created` (`userId`, `createdAt`),
	ADD KEY `idx_payment_tx_status` (`status`);

ALTER TABLE `chat_messages`
	ADD KEY `idx_chat_comic_created` (`comicId`, `createdAt`),
	ADD KEY `idx_chat_chapter_created` (`chapterId`, `createdAt`);

ALTER TABLE `comics`
	ADD KEY `idx_comics_digital_views` (`isDigital`, `viewCount`);

ALTER TABLE `posts`
	ADD KEY `idx_posts_created` (`createdAt`);

ALTER TABLE `notifications`
	ADD KEY `idx_notifications_user_created` (`userId`, `createdAt`);
