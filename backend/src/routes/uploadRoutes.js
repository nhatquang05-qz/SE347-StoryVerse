const express = require('express');
const multer = require('multer');
const path = require('path');
const { uploadImage } = require('../controllers/uploadController');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

const ALLOWED_IMAGE_MIME_TYPES = new Set([
	'image/jpeg',
	'image/jpg',
	'image/png',
	'image/gif',
	'image/webp',
]);
const ALLOWED_IMAGE_EXTENSIONS = new Set(['.jpeg', '.jpg', '.png', '.gif', '.webp']);

const ALLOWED_MEDIA_MIME_TYPES = new Set([
	...ALLOWED_IMAGE_MIME_TYPES,
	'video/mp4',
	'video/webm',
	'video/quicktime',
	'video/ogg',
]);
const ALLOWED_MEDIA_EXTENSIONS = new Set([
	...ALLOWED_IMAGE_EXTENSIONS,
	'.mp4',
	'.webm',
	'.mov',
	'.ogg',
]);

const storage = multer.memoryStorage();

const upload = multer({
	storage: storage,
	limits: { fileSize: 10 * 1024 * 1024 },
	fileFilter: (req, file, cb) => {
		const mime = String(file.mimetype || '').toLowerCase().trim();
		const ext = path.extname(String(file.originalname || '')).toLowerCase();
		if (ALLOWED_IMAGE_MIME_TYPES.has(mime) && ALLOWED_IMAGE_EXTENSIONS.has(ext)) {
			return cb(null, true);
		}
		cb(new Error('Chỉ hỗ trợ upload file ảnh (jpeg, jpg, png, gif, webp)'));
	},
});

const uploadMedia = multer({
	storage: storage,
	limits: { fileSize: 50 * 1024 * 1024 },
	fileFilter: (req, file, cb) => {
		const mime = String(file.mimetype || '').toLowerCase().trim();
		const ext = path.extname(String(file.originalname || '')).toLowerCase();
		if (ALLOWED_MEDIA_MIME_TYPES.has(mime) && ALLOWED_MEDIA_EXTENSIONS.has(ext)) {
			return cb(null, true);
		}
		cb(new Error('Chỉ hỗ trợ upload ảnh (jpeg, png, gif, webp) hoặc video (mp4, webm, mov)'));
	},
});

router.post('/', authenticateToken, upload.single('image'), uploadImage);
router.post('/media', authenticateToken, uploadMedia.single('image'), uploadImage);

module.exports = router;
