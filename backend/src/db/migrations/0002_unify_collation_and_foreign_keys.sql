-- ============================================================================
-- Migration: 0002_unify_collation_and_foreign_keys
-- Created:   2026-12-01
-- Description:
--   1. Đồng nhất charset/collation toàn bộ DB về utf8mb4 / utf8mb4_unicode_ci
--   2. Bổ sung khóa ngoại còn thiếu cho event_christmas_history và giftcodes
-- ============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------------------------------------------------------
-- 1. Đồng nhất collation của database hiện tại và 12 bảng đang dùng 0900_ai_ci
-- ----------------------------------------------------------------------------

ALTER DATABASE CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `users` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `comic_genres` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `cart_items` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `orders` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `order_items` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `payment_transactions` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `chat_messages` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `chat_message_likes` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `user_unlocked_chapters` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `user_wishlist` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `user_missions` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE `daily_comic_stats` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. Dọn dữ liệu mồ côi (nếu có) và bổ sung khóa ngoại còn thiếu
-- ----------------------------------------------------------------------------

DELETE FROM `event_christmas_history`
WHERE `userId` NOT IN (SELECT `id` FROM `users`);

ALTER TABLE `event_christmas_history`
	ADD CONSTRAINT `fk_event_christmas_history_user`
	FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE;

UPDATE `giftcodes`
SET `voucherId` = NULL
WHERE `voucherId` IS NOT NULL
	AND `voucherId` NOT IN (SELECT `id` FROM `vouchers`);

ALTER TABLE `giftcodes`
	ADD KEY `idx_giftcodes_voucher` (`voucherId`),
	ADD CONSTRAINT `fk_giftcodes_voucher`
	FOREIGN KEY (`voucherId`) REFERENCES `vouchers` (`id`) ON DELETE SET NULL;

SET FOREIGN_KEY_CHECKS = 1;
