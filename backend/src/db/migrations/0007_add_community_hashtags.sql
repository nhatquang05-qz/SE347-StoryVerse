-- Add community hashtag tables (`hashtags` and `post_hashtags`)

CREATE TABLE IF NOT EXISTS `hashtags` (
	`id` int NOT NULL AUTO_INCREMENT,
	`name` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
	`normalizedName` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
	`createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	UNIQUE KEY `uq_hashtags_normalizedName` (`normalizedName`),
	KEY `idx_hashtags_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `post_hashtags` (
	`postId` int NOT NULL,
	`hashtagId` int NOT NULL,
	`createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (`postId`, `hashtagId`),
	KEY `idx_post_hashtags_hashtagId_createdAt` (`hashtagId`, `createdAt`),
	CONSTRAINT `fk_post_hashtags_post` FOREIGN KEY (`postId`) REFERENCES `posts` (`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_post_hashtags_hashtag` FOREIGN KEY (`hashtagId`) REFERENCES `hashtags` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
