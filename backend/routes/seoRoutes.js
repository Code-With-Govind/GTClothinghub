const express = require('express');
const router = express.Router();
const { getSitemap, getLlmsTxt } = require('../controllers/seoController');

router.get('/sitemap.xml', getSitemap);
router.get('/llms.txt', getLlmsTxt);

module.exports = router;
