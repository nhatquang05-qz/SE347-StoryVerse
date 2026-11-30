-- ============================================================================
-- Migration: 0001_initial_schema
-- Description: Baseline schema for StoryVerse (36 tables)
-- ============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------------------------------------------------------
-- 1. Core: Users, Comics, Genres, Chapters
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `users` (
	`id` int NOT NULL AUTO_INCREMENT,
	`email` varchar(255) NOT NULL,
	`role` enum('user','admin') DEFAULT 'user',
	`password` varchar(255) NOT NULL,
	`fullName` varchar(255) DEFAULT NULL,
	`phone` varchar(20) DEFAULT NULL,
	`coinBalance` int DEFAULT '1000',
	`lastDailyLogin` timestamp NULL DEFAULT '1999-12-31 17:00:00',
	`consecutiveLoginDays` int DEFAULT '0',
	`level` int DEFAULT '1',
	`exp` decimal(20,2) DEFAULT '0.00',
	`levelSystem` varchar(50) DEFAULT 'default',
	`addresses` json DEFAULT NULL,
	`avatarUrl` varchar(1024) DEFAULT 'https://via.placeholder.com/150',
	`pendingAvatarUrl` varchar(1024) DEFAULT NULL,
	`isBanned` tinyint(1) NOT NULL DEFAULT '0',
	`otpCode` varchar(10) DEFAULT NULL,
	`otpExpires` datetime DEFAULT NULL,
	`resetPasswordToken` varchar(255) DEFAULT NULL,
	`resetPasswordExpires` datetime DEFAULT NULL,
	`acc_created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `comics` (
	`id` int NOT NULL AUTO_INCREMENT,
	`title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
	`author` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	`description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
	`coverImageUrl` varchar(1024) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'https://via.placeholder.com/200x300',
	`status` enum('Ongoing','Completed','Dropped') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'Ongoing',
	`isDigital` tinyint(1) DEFAULT '1',
	`price` decimal(10,2) DEFAULT '0.00',
	`soldCount` int DEFAULT '0',
	`viewCount` int DEFAULT '0',
	`createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	`updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	KEY `idx_title` (`title`),
	KEY `idx_author` (`author`),
	KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `genres` (
	`id` int NOT NULL AUTO_INCREMENT,
	`name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
	`description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
	PRIMARY KEY (`id`),
	UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `comic_genres` (
	`comicId` int NOT NULL,
	`genreId` int NOT NULL,
	PRIMARY KEY (`comicId`,`genreId`),
	KEY `genreId` (`genreId`),
	CONSTRAINT `comic_genres_ibfk_1` FOREIGN KEY (`comicId`) REFERENCES `comics` (`id`) ON DELETE CASCADE,
	CONSTRAINT `comic_genres_ibfk_2` FOREIGN KEY (`genreId`) REFERENCES `genres` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `chapters` (
	`id` int NOT NULL AUTO_INCREMENT,
	`comicId` int NOT NULL,
	`chapterNumber` decimal(6,2) NOT NULL,
	`title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	`contentUrls` json DEFAULT NULL,
	`price` int DEFAULT '0',
	`createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	`updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	`viewCount` int DEFAULT '0',
	PRIMARY KEY (`id`),
	UNIQUE KEY `idx_comic_chapter` (`comicId`,`chapterNumber`),
	CONSTRAINT `chapters_ibfk_1` FOREIGN KEY (`comicId`) REFERENCES `comics` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. E-commerce: Cart, Orders, Payments, Recharge, Reviews, Complaints
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `cart_items` (
	`id` int NOT NULL AUTO_INCREMENT,
	`userId` int NOT NULL,
	`comicId` int NOT NULL,
	`quantity` int DEFAULT '1',
	`createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	`updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	UNIQUE KEY `unique_user_item` (`userId`,`comicId`),
	KEY `comicId` (`comicId`),
	CONSTRAINT `cart_items_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE,
	CONSTRAINT `cart_items_ibfk_2` FOREIGN KEY (`comicId`) REFERENCES `comics` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `orders` (
	`id` int NOT NULL AUTO_INCREMENT,
	`userId` int NOT NULL,
	`fullName` varchar(255) NOT NULL,
	`phone` varchar(20) NOT NULL,
	`address` text NOT NULL,
	`totalAmount` decimal(15,2) NOT NULL,
	`paymentMethod` varchar(20) NOT NULL,
	`status` varchar(50) DEFAULT 'PENDING',
	`createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	KEY `userId` (`userId`),
	CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `order_items` (
	`id` int NOT NULL AUTO_INCREMENT,
	`orderId` int NOT NULL,
	`comicId` int NOT NULL,
	`quantity` int NOT NULL,
	`price` decimal(15,2) NOT NULL,
	`title` varchar(255) DEFAULT NULL,
	`coverImageUrl` varchar(500) DEFAULT NULL,
	PRIMARY KEY (`id`),
	KEY `orderId` (`orderId`),
	KEY `comicId` (`comicId`),
	CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`orderId`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
	CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`comicId`) REFERENCES `comics` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `payment_transactions` (
	`id` int NOT NULL AUTO_INCREMENT,
	`userId` int NOT NULL,
	`orderId` varchar(50) NOT NULL,
	`transactionCode` varchar(50) DEFAULT NULL,
	`amount` decimal(15,2) NOT NULL,
	`status` varchar(20) NOT NULL,
	`type` varchar(20) NOT NULL,
	`description` text,
	`createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	UNIQUE KEY `idx_transaction_code` (`transactionCode`),
	KEY `userId` (`userId`),
	CONSTRAINT `payment_transactions_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `recharge_packs` (
	`id` int NOT NULL AUTO_INCREMENT,
	`coins` int NOT NULL,
	`price` decimal(15,2) NOT NULL,
	`bonus` int DEFAULT '0',
	`name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Tên gói (nếu có)',
	`isActive` tinyint(1) DEFAULT '1',
	`createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `reviews` (
	`id` int NOT NULL AUTO_INCREMENT,
	`userId` int NOT NULL,
	`orderId` int DEFAULT NULL,
	`comicId` int NOT NULL,
	`rating` int DEFAULT NULL,
	`comment` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
	`images` json DEFAULT NULL COMMENT 'Lưu mảng URL ảnh',
	`video` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Lưu URL video',
	`createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	`updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	UNIQUE KEY `unique_order_review` (`userId`,`comicId`,`orderId`),
	KEY `comicId` (`comicId`),
	KEY `fk_reviews_order_new` (`orderId`),
	CONSTRAINT `fk_reviews_order_new` FOREIGN KEY (`orderId`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
	CONSTRAINT `reviews_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE,
	CONSTRAINT `reviews_ibfk_2` FOREIGN KEY (`comicId`) REFERENCES `comics` (`id`) ON DELETE CASCADE,
	CONSTRAINT `reviews_chk_1` CHECK (((`rating` >= 1) AND (`rating` <= 5)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `complaints` (
	`id` int NOT NULL AUTO_INCREMENT,
	`userId` int NOT NULL,
	`orderId` int NOT NULL,
	`description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
	`images` json DEFAULT NULL COMMENT 'Lưu mảng URL ảnh',
	`video` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	`status` enum('PENDING','RESOLVED','REJECTED') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'PENDING',
	`adminReply` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
	`createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	`updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	KEY `userId` (`userId`),
	KEY `orderId` (`orderId`),
	CONSTRAINT `complaints_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE,
	CONSTRAINT `complaints_ibfk_2` FOREIGN KEY (`orderId`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. Promotions: Vouchers, Giftcodes, Flash Sales
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `vouchers` (
	`id` int NOT NULL AUTO_INCREMENT,
	`code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
	`discountType` enum('PERCENT','FIXED') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PERCENT',
	`discountValue` decimal(15,2) NOT NULL,
	`minOrderValue` decimal(15,2) DEFAULT '0.00',
	`maxDiscountAmount` decimal(15,2) DEFAULT NULL,
	`startDate` datetime DEFAULT NULL,
	`endDate` datetime DEFAULT NULL,
	`usageLimit` int DEFAULT NULL,
	`usedCount` int DEFAULT '0',
	`isActive` tinyint(1) DEFAULT '1',
	`createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `user_voucher_usage` (
	`id` int NOT NULL AUTO_INCREMENT,
	`userId` int NOT NULL,
	`voucherId` int NOT NULL,
	`usedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	UNIQUE KEY `unique_user_voucher` (`userId`,`voucherId`),
	KEY `user_voucher_usage_ibfk_2` (`voucherId`),
	CONSTRAINT `user_voucher_usage_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE,
	CONSTRAINT `user_voucher_usage_ibfk_2` FOREIGN KEY (`voucherId`) REFERENCES `vouchers` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `giftcodes` (
	`id` int NOT NULL AUTO_INCREMENT,
	`code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
	`coinReward` int DEFAULT '0',
	`expReward` int DEFAULT '0',
	`voucherId` int DEFAULT NULL,
	`usageLimit` int DEFAULT '1',
	`usedCount` int DEFAULT '0',
	`expiryDate` datetime DEFAULT NULL,
	`isActive` tinyint(1) DEFAULT '1',
	`createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `user_giftcode_usage` (
	`id` int NOT NULL AUTO_INCREMENT,
	`userId` int NOT NULL,
	`giftcodeId` int NOT NULL,
	`claimedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	UNIQUE KEY `unique_user_code` (`userId`,`giftcodeId`),
	KEY `user_giftcode_usage_ibfk_2` (`giftcodeId`),
	CONSTRAINT `user_giftcode_usage_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE,
	CONSTRAINT `user_giftcode_usage_ibfk_2` FOREIGN KEY (`giftcodeId`) REFERENCES `giftcodes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `flash_sales` (
	`id` int NOT NULL AUTO_INCREMENT,
	`name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
	`startTime` datetime NOT NULL,
	`endTime` datetime NOT NULL,
	`status` enum('PENDING','ACTIVE','ENDED') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'PENDING',
	`createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `flash_sale_items` (
	`id` int NOT NULL AUTO_INCREMENT,
	`flashSaleId` int NOT NULL,
	`comicId` int NOT NULL,
	`salePrice` int NOT NULL,
	`quantityLimit` int NOT NULL DEFAULT '10',
	`soldQuantity` int NOT NULL DEFAULT '0',
	PRIMARY KEY (`id`),
	KEY `flash_sale_items_ibfk_1` (`flashSaleId`),
	KEY `flash_sale_items_ibfk_2` (`comicId`),
	CONSTRAINT `flash_sale_items_ibfk_1` FOREIGN KEY (`flashSaleId`) REFERENCES `flash_sales` (`id`) ON DELETE CASCADE,
	CONSTRAINT `flash_sale_items_ibfk_2` FOREIGN KEY (`comicId`) REFERENCES `comics` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. Community & Chat: Posts, Comments, Chat, Reports, Notifications
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `posts` (
	`id` int NOT NULL AUTO_INCREMENT,
	`userId` int NOT NULL,
	`content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
	`imageUrl` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	`createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	`updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	KEY `posts_ibfk_1` (`userId`),
	CONSTRAINT `posts_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `post_likes` (
	`id` int NOT NULL AUTO_INCREMENT,
	`postId` int NOT NULL,
	`userId` int NOT NULL,
	`createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	UNIQUE KEY `unique_like` (`postId`,`userId`),
	KEY `post_likes_ibfk_2` (`userId`),
	CONSTRAINT `post_likes_ibfk_1` FOREIGN KEY (`postId`) REFERENCES `posts` (`id`) ON DELETE CASCADE,
	CONSTRAINT `post_likes_ibfk_2` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `comments` (
	`id` int NOT NULL AUTO_INCREMENT,
	`postId` int NOT NULL,
	`userId` int NOT NULL,
	`parentId` int DEFAULT NULL,
	`content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
	`imageUrl` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	`stickerUrl` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	`createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	KEY `fk_comment_parent` (`parentId`),
	KEY `comments_ibfk_1` (`postId`),
	KEY `comments_ibfk_2` (`userId`),
	CONSTRAINT `comments_ibfk_1` FOREIGN KEY (`postId`) REFERENCES `posts` (`id`) ON DELETE CASCADE,
	CONSTRAINT `comments_ibfk_2` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_comment_parent` FOREIGN KEY (`parentId`) REFERENCES `comments` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `comment_likes` (
	`id` int NOT NULL AUTO_INCREMENT,
	`commentId` int NOT NULL,
	`userId` int NOT NULL,
	`createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	UNIQUE KEY `unique_comment_like` (`commentId`,`userId`),
	KEY `comment_likes_ibfk_2` (`userId`),
	CONSTRAINT `comment_likes_ibfk_1` FOREIGN KEY (`commentId`) REFERENCES `comments` (`id`) ON DELETE CASCADE,
	CONSTRAINT `comment_likes_ibfk_2` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `chat_messages` (
	`id` int NOT NULL AUTO_INCREMENT,
	`userId` int NOT NULL,
	`comicId` int DEFAULT NULL,
	`chapterId` int DEFAULT NULL,
	`message` text,
	`imageUrl` varchar(255) DEFAULT NULL,
	`stickerUrl` varchar(255) DEFAULT NULL,
	`replyToMessageId` int DEFAULT NULL,
	`createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	KEY `userId` (`userId`),
	KEY `comicId` (`comicId`),
	KEY `chapterId` (`chapterId`),
	KEY `replyToMessageId` (`replyToMessageId`),
	CONSTRAINT `chat_messages_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`),
	CONSTRAINT `chat_messages_ibfk_2` FOREIGN KEY (`comicId`) REFERENCES `comics` (`id`),
	CONSTRAINT `chat_messages_ibfk_3` FOREIGN KEY (`chapterId`) REFERENCES `chapters` (`id`),
	CONSTRAINT `chat_messages_ibfk_4` FOREIGN KEY (`replyToMessageId`) REFERENCES `chat_messages` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `chat_message_likes` (
	`messageId` int NOT NULL,
	`userId` int NOT NULL,
	PRIMARY KEY (`messageId`,`userId`),
	KEY `userId` (`userId`),
	CONSTRAINT `chat_message_likes_ibfk_1` FOREIGN KEY (`messageId`) REFERENCES `chat_messages` (`id`) ON DELETE CASCADE,
	CONSTRAINT `chat_message_likes_ibfk_2` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `reports` (
	`id` int NOT NULL AUTO_INCREMENT,
	`reporterId` int NOT NULL,
	`targetId` int NOT NULL,
	`targetType` enum('POST','COMMENT','CHAT_MESSAGE') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
	`reason` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
	`snapshotContent` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
	`snapshotImage` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	`status` enum('PENDING','RESOLVED','REJECTED') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'PENDING',
	`createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	KEY `reports_ibfk_1` (`reporterId`),
	CONSTRAINT `reports_ibfk_1` FOREIGN KEY (`reporterId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `notifications` (
	`id` int NOT NULL AUTO_INCREMENT,
	`userId` int NOT NULL,
	`type` enum('SYSTEM','ORDER','COMIC','COMMUNITY','RECHARGE') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'SYSTEM',
	`title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
	`message` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
	`referenceId` int DEFAULT NULL,
	`referenceType` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	`isRead` tinyint(1) DEFAULT '0',
	`imageUrl` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	`createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	KEY `idx_user_read` (`userId`,`isRead`),
	CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. User Reading, Library, Missions & Events
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `user_bookmarks` (
	`userId` int NOT NULL,
	`comicId` int NOT NULL,
	`lastReadChapterId` int DEFAULT NULL,
	`updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	PRIMARY KEY (`userId`,`comicId`),
	KEY `comicId` (`comicId`),
	KEY `lastReadChapterId` (`lastReadChapterId`),
	CONSTRAINT `user_bookmarks_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE,
	CONSTRAINT `user_bookmarks_ibfk_2` FOREIGN KEY (`comicId`) REFERENCES `comics` (`id`) ON DELETE CASCADE,
	CONSTRAINT `user_bookmarks_ibfk_3` FOREIGN KEY (`lastReadChapterId`) REFERENCES `chapters` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `user_library` (
	`userId` int NOT NULL,
	`comicId` int NOT NULL,
	`purchasedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (`userId`,`comicId`),
	KEY `comicId` (`comicId`),
	CONSTRAINT `user_library_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE,
	CONSTRAINT `user_library_ibfk_2` FOREIGN KEY (`comicId`) REFERENCES `comics` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `user_unlocked_chapters` (
	`userId` int NOT NULL,
	`chapterId` int NOT NULL,
	`unlockedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (`userId`,`chapterId`),
	KEY `chapterId_idx` (`chapterId`),
	CONSTRAINT `fk_user_unlocked_chapter` FOREIGN KEY (`chapterId`) REFERENCES `chapters` (`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_user_unlocked_user` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `user_wishlist` (
	`userId` int NOT NULL,
	`comicId` int NOT NULL,
	`createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (`userId`,`comicId`),
	KEY `comicId` (`comicId`),
	CONSTRAINT `user_wishlist_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE,
	CONSTRAINT `user_wishlist_ibfk_2` FOREIGN KEY (`comicId`) REFERENCES `comics` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `user_missions` (
	`userId` int NOT NULL,
	`missionType` varchar(50) NOT NULL,
	`progress` int DEFAULT '0',
	`target` int DEFAULT '1',
	`isClaimed` tinyint(1) DEFAULT '0',
	`updatedAt` date NOT NULL,
	PRIMARY KEY (`userId`,`missionType`,`updatedAt`),
	CONSTRAINT `user_missions_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `user_event_status` (
	`userId` int NOT NULL,
	`spins` int DEFAULT '0',
	`lastWishDate` date DEFAULT NULL,
	PRIMARY KEY (`userId`),
	CONSTRAINT `fk_event_status_user` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `event_christmas_history` (
	`id` int NOT NULL AUTO_INCREMENT,
	`userId` int NOT NULL,
	`rewardType` enum('coin','voucher','physical_comic','luck') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
	`rewardValue` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	`createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	KEY `idx_user_event` (`userId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `event_christmas_wishes` (
	`id` int NOT NULL AUTO_INCREMENT,
	`userId` int NOT NULL,
	`content` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
	`createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	KEY `event_christmas_wishes_ibfk_1` (`userId`),
	CONSTRAINT `event_christmas_wishes_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. Analytics & Support
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `daily_comic_stats` (
	`id` int NOT NULL AUTO_INCREMENT,
	`comic_id` int NOT NULL,
	`view_date` date NOT NULL,
	`daily_view_count` int DEFAULT '0',
	PRIMARY KEY (`id`),
	UNIQUE KEY `idx_comic_date` (`comic_id`,`view_date`),
	CONSTRAINT `daily_comic_stats_ibfk_1` FOREIGN KEY (`comic_id`) REFERENCES `comics` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `contact_messages` (
	`id` int NOT NULL AUTO_INCREMENT,
	`name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
	`email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
	`subject` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	`message` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
	`status` enum('pending','replied') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'pending',
	`admin_response` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
	`createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	`updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
