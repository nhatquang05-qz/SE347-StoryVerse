const express = require('express');
const router = express.Router();
const hashtagController = require('../controllers/hashtagController');

router.get('/suggest', hashtagController.suggestHashtags);
router.get('/trending', hashtagController.getTrendingHashtags);

module.exports = router;
