const express = require('express');
const router = express.Router();
const { getAnalyticsData, getProAnalyticsReport } = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');
const { requireEntitlement } = require('../middleware/entitlementMiddleware');

router.use(protect);

// @route   GET /api/analytics
// @desc    Get overview analytics data
router.get('/', getAnalyticsData);

// @route   GET /api/analytics/pro-report
// @desc    Get Pro/Premium extended analytics & budget performance insights
router.get('/pro-report', requireEntitlement('advancedReports', 'Pro'), getProAnalyticsReport);

module.exports = router;
