-- ============================================================================
-- Migration: 0006_add_newsletter_tables
-- Created:   2026-12-01
-- Description: Khôi phục bảng newsletter_subscribers cho tính năng Trạm Phát Tin
--              (Newsletter) dựa trên newsletterModel.js & newsletterController.js.
-- ============================================================================

CREATE TABLE IF NOT EXISTS `newsletter_subscribers` (
	`id` int NOT NULL AUTO_INCREMENT,
	`email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
	`isActive` tinyint(1) NOT NULL DEFAULT '1',
	`subscribedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	`updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	UNIQUE KEY `uniq_newsletter_email` (`email`),
	KEY `idx_newsletter_active` (`isActive`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
