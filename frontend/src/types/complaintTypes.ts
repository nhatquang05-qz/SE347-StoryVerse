export type ComplaintType = 'ORDER' | 'RECHARGE';

export type ComplaintStatus = 'PENDING' | 'PROCESSING' | 'RESOLVED' | 'REJECTED';

export type ComplaintReason =
	| 'DAMAGED'
	| 'WRONG_ITEM'
	| 'MISSING_ITEM'
	| 'NOT_RECEIVED'
	| 'OTHER';

export type RechargeComplaintReason =
	| 'DEDUCTED_NO_COINS'
	| 'WRONG_COIN_AMOUNT'
	| 'DUPLICATE_CHARGE'
	| 'VNPAY_ERROR'
	| 'OTHER';

export type ComplaintResolution = 'REFUND' | 'REPLACE' | 'PARTIAL_REFUND' | 'OTHER';

export type RechargeComplaintResolution = 'ADD_COINS' | 'REFUND' | 'OTHER';

export type AnyComplaintResolution = ComplaintResolution | RechargeComplaintResolution;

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
	complaintType?: ComplaintType;
	orderId: number | null;
	transactionId?: number | null;
	transactionCode?: string | null;
	packId?: number | null;
	rechargeAmount?: number | string | null;
	transactionStatus?: string | null;
	transactionDescription?: string | null;
	transactionCreatedAt?: string | null;
	packCoins?: number | null;
	packBonus?: number | null;
	packPrice?: number | string | null;
	packName?: string | null;
	reason?: ComplaintReason | RechargeComplaintReason | string | null;
	requestedResolution?: AnyComplaintResolution | string | null;
	description: string;
	images: string[] | string | null;
	video: string | null;
	status: ComplaintStatus;
	resolutionType?: AnyComplaintResolution | string | null;
	compensatedCoins?: number | null;
	compensatedAt?: string | null;
	adminReply: string | null;
	adminId?: number | null;
	resolvedAt?: string | null;
	createdAt: string;
	updatedAt?: string;
}

export interface AdminComplaintRecord extends ComplaintRecord {
	orderDisplayId: number | null;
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
