-- ============================================================================
-- Migration: 0010_add_recharge_complaints
-- Created:   2026-12-02
-- Description: Mở rộng bảng complaints để hỗ trợ khiếu nại nạp xu (RECHARGE)
--              bên cạnh khiếu nại đơn hàng (ORDER): cho phép orderId NULL,
--              bổ sung thông tin giao dịch nạp xu (transactionId, transactionCode,
--              packId, rechargeAmount) và theo dõi cộng bù xu (compensatedCoins,
--              compensatedAt) tránh cộng trùng.
-- ============================================================================

ALTER TABLE `complaints`
	ADD COLUMN `complaintType` enum('ORDER','RECHARGE') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ORDER' AFTER `userId`,
	MODIFY COLUMN `orderId` int DEFAULT NULL,
	ADD COLUMN `transactionId` int DEFAULT NULL AFTER `orderId`,
	ADD COLUMN `transactionCode` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL AFTER `transactionId`,
	ADD COLUMN `packId` int DEFAULT NULL AFTER `transactionCode`,
	ADD COLUMN `rechargeAmount` decimal(15,2) DEFAULT NULL AFTER `packId`,
	ADD COLUMN `compensatedCoins` int unsigned DEFAULT NULL AFTER `resolutionType`,
	ADD COLUMN `compensatedAt` timestamp NULL DEFAULT NULL AFTER `compensatedCoins`,
	ADD KEY `idx_complaints_type_status` (`complaintType`, `status`, `createdAt`),
	ADD KEY `idx_complaints_transaction` (`transactionId`),
	ADD KEY `idx_complaints_pack` (`packId`),
	ADD CONSTRAINT `fk_complaints_transaction` FOREIGN KEY (`transactionId`) REFERENCES `payment_transactions` (`id`) ON DELETE SET NULL,
	ADD CONSTRAINT `fk_complaints_pack` FOREIGN KEY (`packId`) REFERENCES `recharge_packs` (`id`) ON DELETE SET NULL;
