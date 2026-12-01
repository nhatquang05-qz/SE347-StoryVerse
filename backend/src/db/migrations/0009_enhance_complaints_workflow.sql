-- ============================================================================
-- Migration: 0009_enhance_complaints_workflow
-- Created:   2026-12-02
-- Description: Bổ sung cấu trúc rõ ràng cho quy trình giải quyết khiếu nại:
--              lý do khiếu nại (reason), phương án mong muốn (requestedResolution),
--              trạng thái đang xử lý (PROCESSING), phương án xử lý thực tế
--              (resolutionType), thời điểm giải quyết (resolvedAt) và adminId.
-- ============================================================================

ALTER TABLE `complaints`
	MODIFY COLUMN `status` enum('PENDING','PROCESSING','RESOLVED','REJECTED') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
	ADD COLUMN `reason` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'OTHER' AFTER `orderId`,
	ADD COLUMN `requestedResolution` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'OTHER' AFTER `reason`,
	ADD COLUMN `resolutionType` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL AFTER `status`,
	ADD COLUMN `adminId` int DEFAULT NULL AFTER `adminReply`,
	ADD COLUMN `resolvedAt` timestamp NULL DEFAULT NULL AFTER `adminId`,
	ADD KEY `idx_complaints_status_created` (`status`, `createdAt`);
