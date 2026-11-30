const uploadService = require('../services/uploadService');

const uploadImage = async (req, res) => {
	if (!req.file || !req.file.buffer) {
		return res.status(400).json({ error: 'No file uploaded or file buffer is missing.' });
	}

	const { uploadType, comicName, chapterNumber } = req.body;
	const targetFolder = uploadService.resolveUploadFolder({
		uploadType,
		comicName,
		chapterNumber,
	});

	try {
		const result = await uploadService.uploadImageService(
			req.file.buffer,
			req.file.originalname,
			req.file.size,
			targetFolder,
		);

		res.status(result.status).json({
			message: result.message,
			imageUrl: result.imageUrl,
			publicId: result.publicId,
			folder: targetFolder,
		});
	} catch (error) {
		const status = error.status || 500;
		console.error('Upload Failed:', error);
		res.status(status).json({ error: error.error || 'Failed to upload image.' });
	}
};

module.exports = { uploadImage };
