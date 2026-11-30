const express = require('express');
const multer = require('multer');
const path = require('path');
const { uploadImage } = require('../controllers/uploadController');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

const ALLOWED_MIME_TYPES = new Set([
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
]);
const ALLOWED_EXTENSIONS = new Set(['.jpeg', '.jpg', '.png', '.gif', '.webp']);

const storage = multer.memoryStorage();
const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, 
    fileFilter: (req, file, cb) => {
        const mime = String(file.mimetype || '').toLowerCase().trim();
        const ext = path.extname(String(file.originalname || '')).toLowerCase();
        if (ALLOWED_MIME_TYPES.has(mime) && ALLOWED_EXTENSIONS.has(ext)) {
            return cb(null, true);
        }
        cb(new Error("Chỉ hỗ trợ upload file ảnh (jpeg, jpg, png, gif, webp)"));
    }
});

router.post('/', authenticateToken, upload.single('image'), uploadImage);

module.exports = router;