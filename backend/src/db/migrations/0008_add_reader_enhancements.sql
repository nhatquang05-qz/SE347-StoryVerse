-- ============================================================================
-- Migration: 0008_add_reader_enhancements
-- Created:   2026-12-01
-- Description: Bổ sung cột pageNumber cho bình luận theo trang/Danmaku,
--              bảng ghi chú trang đọc (user_reading_notes),
--              bảng thưởng hoàn thành chương (user_chapter_rewards)
--              và bảng chuỗi ngày đọc (user_reading_streaks).
-- ============================================================================

ALTER TABLE `chat_messages`
	ADD COLUMN `pageNumber` int unsigned DEFAULT NULL AFTER `chapterId`,
	ADD KEY `idx_chat_messages_chapter_page` (`comicId`, `chapterId`, `pageNumber`);

CREATE TABLE IF NOT EXISTS `user_reading_notes` (
	`id` int NOT NULL AUTO_INCREMENT,
	`userId` int NOT NULL,
	`comicId` int NOT NULL,
	`chapterId` int NOT NULL,
	`pageNumber` int unsigned NOT NULL,
	`note` text NOT NULL,
	`createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	`updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	KEY `idx_reading_notes_user_chapter` (`userId`, `comicId`, `chapterId`, `pageNumber`),
	KEY `idx_reading_notes_user_updated` (`userId`, `updatedAt`),
	CONSTRAINT `fk_reading_notes_user` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_reading_notes_comic` FOREIGN KEY (`comicId`) REFERENCES `comics` (`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_reading_notes_chapter` FOREIGN KEY (`chapterId`) REFERENCES `chapters` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `user_chapter_rewards` (
	`id` int NOT NULL AUTO_INCREMENT,
	`userId` int NOT NULL,
	`comicId` int NOT NULL,
	`chapterId` int NOT NULL,
	`rewardDate` date NOT NULL,
	`expGained` decimal(10,2) NOT NULL DEFAULT '0.00',
	`coinsGained` int NOT NULL DEFAULT '0',
	`createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	UNIQUE KEY `uq_user_chapter_reward_day` (`userId`, `chapterId`, `rewardDate`),
	KEY `idx_user_reward_date` (`userId`, `rewardDate`),
	CONSTRAINT `fk_chapter_rewards_user` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_chapter_rewards_comic` FOREIGN KEY (`comicId`) REFERENCES `comics` (`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_chapter_rewards_chapter` FOREIGN KEY (`chapterId`) REFERENCES `chapters` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `user_reading_streaks` (
	`userId` int NOT NULL,
	`currentStreak` int unsigned NOT NULL DEFAULT '0',
	`longestStreak` int unsigned NOT NULL DEFAULT '0',
	`lastReadDate` date DEFAULT NULL,
	`totalChaptersCompleted` int unsigned NOT NULL DEFAULT '0',
	`updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	PRIMARY KEY (`userId`),
	CONSTRAINT `fk_reading_streaks_user` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
