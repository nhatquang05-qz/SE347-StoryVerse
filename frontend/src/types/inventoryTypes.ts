export type StockStatus = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';

export interface InventoryItem {
	id: number;
	title: string;
	author?: string | null;
	coverImageUrl: string;
	status: 'Ongoing' | 'Completed' | 'Dropped';
	price: number;
	stockQuantity: number;
	costPrice: number;
	lowStockThreshold: number;
	soldCount: number;
	updatedAt: string;
	lastImportAt?: string | null;
	stockStatus: StockStatus;
	inventoryValue: number;
	unitProfit: number;
	profitMargin: number;
}

export interface InventorySummary {
	totalTitles: number;
	totalUnits: number;
	totalInventoryValue: number;
	totalRetailValue: number;
	lowStockCount: number;
	outOfStockCount: number;
	pendingReservedOrders: number;
}

export interface InventoryOverviewResponse {
	summary: InventorySummary;
	items: InventoryItem[];
}

export type InventoryTransactionType = 'IMPORT' | 'SALE' | 'RESTORE' | 'ADJUSTMENT';

export interface InventoryTransaction {
	id: number;
	comicId: number;
	comicTitle: string;
	comicCover?: string | null;
	type: InventoryTransactionType;
	quantityChange: number;
	stockBefore: number;
	stockAfter: number;
	unitCost?: number | null;
	totalCost?: number | null;
	supplier?: string | null;
	referenceType?: string | null;
	referenceId?: number | null;
	note?: string | null;
	createdBy?: number | null;
	actorName?: string | null;
	createdAt: string;
}

export interface InventoryTransactionsResponse {
	data: InventoryTransaction[];
	pagination: {
		page: number;
		limit: number;
		total: number;
		totalPages: number;
	};
}
