export type ComplaintStatus = 'PENDING' | 'PROCESSING' | 'RESOLVED' | 'REJECTED';

export type ComplaintReason =
	| 'DAMAGED'
	| 'WRONG_ITEM'
	| 'MISSING_ITEM'
	| 'NOT_RECEIVED'
	| 'OTHER';

export type ComplaintResolution = 'REFUND' | 'REPLACE' | 'PARTIAL_REFUND' | 'OTHER';

export interface ComplaintOrderItem {
	id: number;
	comicId: number;
	title: string;
	coverImageUrl: string;
	quantity: number;
	price: number;
}

export interface ComplaintRecord {
	id: number;
	userId: number;
	orderId: number;
	reason?: ComplaintReason | string | null;
	requestedResolution?: ComplaintResolution | string | null;
	description: string;
	images: string[] | string | null;
	video: string | null;
	status: ComplaintStatus;
	resolutionType?: ComplaintResolution | string | null;
	adminReply: string | null;
	adminId?: number | null;
	resolvedAt?: string | null;
	createdAt: string;
	updatedAt?: string;
}

export interface AdminComplaintRecord extends ComplaintRecord {
	orderDisplayId: number;
	transactionCode: string | null;
	fullName: string;
	email: string;
	orderStatus?: string;
	orderTotalAmount?: number | string;
	orderPaymentMethod?: string;
	receiverName?: string;
	receiverPhone?: string;
	shippingAddress?: string;
	orderCreatedAt?: string;
	orderItems?: ComplaintOrderItem[];
}
