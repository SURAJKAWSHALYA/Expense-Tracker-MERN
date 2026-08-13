const express = require('express');
const router = express.Router();
const { getAnalyticsData } = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

// @route   GET /api/analytics
// @desc    Get all analytics data
router.get('/', getAnalyticsData);

module.exports = router;
