const uploadModel = require('../models/uploadModel');

const CLOUDINARY_FOLDERS = {
	AVATARS: 'storyverse_avatars',
	COMICS: 'storyverse_comics',
	BANNERS: 'storyverse_banners',
	COMMUNITY_POSTS: 'storyverse_community/posts',
	COMMUNITY_COMMENTS: 'storyverse_community/comments',
	CHATS: 'storyverse_chats',
	REVIEWS: 'storyverse_reviews',
	COMPLAINTS: 'storyverse_complaints',
	OTHERS: 'storyverse_others',
};

const sanitizeSegment = (str) => {
	if (!str) return '';
	return String(str)
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/đ/g, 'd')
		.replace(/Đ/g, 'D')
		.replace(/[^a-zA-Z0-9\-_]/g, '_')
		.replace(/_+/g, '_')
		.replace(/^_+|_+$/g, '')
		.toLowerCase();
};

const resolveUploadFolder = ({ uploadType, comicName, chapterNumber } = {}) => {
	const safeComicName = sanitizeSegment(comicName);
	const safeChapterNumber = sanitizeSegment(chapterNumber);

	switch (uploadType) {
		case 'user_avatar':
			return CLOUDINARY_FOLDERS.AVATARS;

		case 'comic_cover':
			return safeComicName
				? `${CLOUDINARY_FOLDERS.COMICS}/${safeComicName}/covers`
				: `${CLOUDINARY_FOLDERS.COMICS}/covers`;

		case 'chapter_content':
			if (safeComicName && safeChapterNumber) {
				return `${CLOUDINARY_FOLDERS.COMICS}/${safeComicName}/chapters/${safeChapterNumber}`;
			}
			if (safeComicName) {
				return `${CLOUDINARY_FOLDERS.COMICS}/${safeComicName}/chapters`;
			}
			return `${CLOUDINARY_FOLDERS.COMICS}/chapters`;

		case 'banner':
			return CLOUDINARY_FOLDERS.BANNERS;

		case 'community_post':
			return CLOUDINARY_FOLDERS.COMMUNITY_POSTS;

		case 'community_comment':
			return CLOUDINARY_FOLDERS.COMMUNITY_COMMENTS;

		case 'chat_image':
			return CLOUDINARY_FOLDERS.CHATS;

		case 'review_media':
			return CLOUDINARY_FOLDERS.REVIEWS;

		case 'complaint_media':
			return CLOUDINARY_FOLDERS.COMPLAINTS;

		default:
			return CLOUDINARY_FOLDERS.OTHERS;
	}
};

const uploadImageService = async (fileBuffer, originalname, size, folderPath) => {
	if (!fileBuffer) {
		throw { status: 400, error: 'No file uploaded or file buffer is missing.' };
	}

	let finalFolder = CLOUDINARY_FOLDERS.OTHERS;

	if (folderPath && typeof folderPath === 'string' && folderPath.trim() !== '') {
		finalFolder = folderPath.trim().replace(/^\/+|\/+$/g, '');
	}

	try {
		const options = {
			folder: finalFolder,
			resource_type: 'auto',
		};

		console.log(
			`[Service] Uploading '${originalname}' (${size} bytes) to Cloudinary folder: '${finalFolder}'`,
		);

		const result = await uploadModel.uploadFromBufferRaw(fileBuffer, options);

		console.log('[Service] Upload Success. Public ID:', result.public_id);

		return {
			message: 'Upload successful',
			imageUrl: result.secure_url,
			publicId: result.public_id,
			status: 200,
		};
	} catch (error) {
		console.error('[Service] Error:', error);
		let errorMessage = 'Failed to upload image.';
		if (error instanceof Error) {
			errorMessage += ` Details: ${error.message}`;
		}
		throw { status: error.status || 500, error: errorMessage };
	}
};

module.exports = {
	CLOUDINARY_FOLDERS,
	sanitizeSegment,
	resolveUploadFolder,
	uploadImageService,
};
