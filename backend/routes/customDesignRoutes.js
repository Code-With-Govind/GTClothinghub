const express = require('express');
const router = express.Router();
const {
  getConfig,
  createCustomDesign,
  getMyCustomDesigns,
  getAllCustomDesigns,
  updateCustomDesignStatus,
} = require('../controllers/customDesignController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/config', getConfig);
router.get('/my', protect, getMyCustomDesigns);
router.route('/').get(protect, admin, getAllCustomDesigns).post(protect, createCustomDesign);
router.patch('/:id/status', protect, admin, updateCustomDesignStatus);

module.exports = router;
