-- ============================================================================
-- Migration: 0005_add_inventory_and_order_stock_tracking
-- Created:   2026-12-01
-- Description: Bổ sung quản lý kho hàng (tồn kho, giá nhập, ngưỡng cảnh báo,
--              sổ cái nhập/xuất/hoàn kho) và theo dõi giữ kho / lý do thanh toán
--              thất bại cho đơn hàng nhằm xử lý race condition chống overselling.
-- ============================================================================

-- 1. Thêm thông tin kho hàng cho bảng comics (áp dụng cho truyện giấy isDigital = 0)
ALTER TABLE `comics`
	ADD COLUMN `stockQuantity` int unsigned NOT NULL DEFAULT '0' AFTER `price`,
	ADD COLUMN `costPrice` decimal(15,2) NOT NULL DEFAULT '0.00' AFTER `stockQuantity`,
	ADD COLUMN `lowStockThreshold` int unsigned NOT NULL DEFAULT '10' AFTER `costPrice`,
	ADD KEY `idx_comics_physical_stock` (`isDigital`, `stockQuantity`);

-- 2. Thêm thông tin giữ kho, hạn thanh toán & lý do thất bại cho bảng orders
ALTER TABLE `orders`
	ADD COLUMN `stockReserved` tinyint(1) NOT NULL DEFAULT '0' AFTER `status`,
	ADD COLUMN `paymentFailureReason` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL AFTER `stockReserved`,
	ADD COLUMN `expiresAt` datetime DEFAULT NULL AFTER `paymentFailureReason`,
	ADD KEY `idx_orders_pending_expiry` (`status`, `paymentMethod`, `stockReserved`, `expiresAt`);

-- 3. Lưu snapshot giá nhập tại thời điểm đặt hàng để tính lợi nhuận chính xác
ALTER TABLE `order_items`
	ADD COLUMN `costPrice` decimal(15,2) NOT NULL DEFAULT '0.00' AFTER `price`;

-- 4. Bảng sổ cái biến động kho (nhập kho, xuất bán, hoàn kho, kiểm kê điều chỉnh)
CREATE TABLE IF NOT EXISTS `inventory_transactions` (
	`id` int NOT NULL AUTO_INCREMENT,
	`comicId` int NOT NULL,
	`type` enum('IMPORT','SALE','RESTORE','ADJUSTMENT') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
	`quantityChange` int NOT NULL,
	`stockBefore` int NOT NULL,
	`stockAfter` int NOT NULL,
	`unitCost` decimal(15,2) DEFAULT NULL,
	`totalCost` decimal(15,2) DEFAULT NULL,
	`supplier` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	`referenceType` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	`referenceId` int DEFAULT NULL,
	`note` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
	`createdBy` int DEFAULT NULL,
	`createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (`id`),
	KEY `idx_inv_tx_comic_created` (`comicId`, `createdAt`),
	KEY `idx_inv_tx_type_created` (`type`, `createdAt`),
	KEY `idx_inv_tx_ref` (`referenceType`, `referenceId`),
	KEY `idx_inv_tx_created_by` (`createdBy`),
	CONSTRAINT `fk_inventory_tx_comic` FOREIGN KEY (`comicId`) REFERENCES `comics` (`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_inventory_tx_user` FOREIGN KEY (`createdBy`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
