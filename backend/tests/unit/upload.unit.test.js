const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loader } = require('../helpers/load.helper');

function loadUploadService() {
	return loader({
		'models/uploadModel.js': {
			uploadFromBufferRaw: async (_buffer, options) => ({
				secure_url: `https://res.cloudinary.com/demo/image/upload/${options.folder}/sample.png`,
				public_id: `${options.folder}/sample`,
			}),
		},
	})('services/uploadService.js');
}

test('resolveUploadFolder maps all StoryVerse upload types to structured folders', () => {
	const { resolveUploadFolder } = loadUploadService();

	assert.equal(resolveUploadFolder({ uploadType: 'user_avatar' }), 'storyverse_avatars');
	assert.equal(
		resolveUploadFolder({ uploadType: 'comic_cover', comicName: 'Đấu Phá Thương Khung!' }),
		'storyverse_comics/dau_pha_thuong_khung/covers',
	);
	assert.equal(resolveUploadFolder({ uploadType: 'comic_cover' }), 'storyverse_comics/covers');
	assert.equal(
		resolveUploadFolder({
			uploadType: 'chapter_content',
			comicName: 'One Piece',
			chapterNumber: '10.5',
		}),
		'storyverse_comics/one_piece/chapters/10_5',
	);
	assert.equal(
		resolveUploadFolder({ uploadType: 'chapter_content', comicName: 'One Piece' }),
		'storyverse_comics/one_piece/chapters',
	);
	assert.equal(
		resolveUploadFolder({ uploadType: 'chapter_content' }),
		'storyverse_comics/chapters',
	);
	assert.equal(resolveUploadFolder({ uploadType: 'banner' }), 'storyverse_banners');
	assert.equal(
		resolveUploadFolder({ uploadType: 'community_post' }),
		'storyverse_community/posts',
	);
	assert.equal(
		resolveUploadFolder({ uploadType: 'community_comment' }),
		'storyverse_community/comments',
	);
	assert.equal(resolveUploadFolder({ uploadType: 'chat_image' }), 'storyverse_chats');
	assert.equal(resolveUploadFolder({ uploadType: 'review_media' }), 'storyverse_reviews');
	assert.equal(resolveUploadFolder({ uploadType: 'complaint_media' }), 'storyverse_complaints');
	assert.equal(resolveUploadFolder({ uploadType: 'unknown_type' }), 'storyverse_others');
	assert.equal(resolveUploadFolder(), 'storyverse_others');
});

test('sanitizeSegment strips Vietnamese accents, symbols, and traversal characters', () => {
	const { sanitizeSegment } = loadUploadService();

	assert.equal(sanitizeSegment('  ../Truyện Mới #1!  '), 'truyen_moi_1');
	assert.equal(sanitizeSegment('Đường Đến Đỉnh Cao'), 'duong_den_dinh_cao');
	assert.equal(sanitizeSegment(''), '');
});
