export interface Comment {
	id: number;
	postId: number;
	userId: number;
	userName: string;
	avatar: string;
	content: string;
	imageUrl?: string;
	stickerUrl?: string;
	parentId?: number | null;
	createdAt: string;
	likeCount: number;
	isLiked: boolean;
}

export interface HashtagItem {
	id: number;
	name: string;
	normalizedName: string;
	postCount: number;
	recentPostCount?: number;
}

export interface HashtagSuggestResponse {
	query: string;
	normalizedQuery: string;
	exactMatch: boolean;
	suggestions: HashtagItem[];
}

export interface Post {
	lastActivityAt?: string;
	id: number;
	userId: number;
	userName: string;
	avatar: string;
	content: string;
	imageUrl?: string;
	createdAt: string;
	likeCount: number;
	commentCount: number;
	isLiked: boolean;
	comments?: Comment[];
	hashtags?: Pick<HashtagItem, 'id' | 'name' | 'normalizedName'>[];
}
