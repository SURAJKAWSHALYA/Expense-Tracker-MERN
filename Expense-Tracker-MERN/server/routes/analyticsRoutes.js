const express = require('express');
const router = express.Router();
const { getSummary, getCategoryBreakdown, getMonthlyData } = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

// All analytics routes should be protected, requiring a valid JWT token
router.use(protect);

// @route   GET /api/analytics/summary
// @desc    Get total income, expense, balance
router.get('/summary', getSummary);

// @route   GET /api/analytics/categories
// @desc    Get expense breakdown by category
router.get('/categories', getCategoryBreakdown);

// @route   GET /api/analytics/monthly
// @desc    Get monthly income vs expense
router.get('/monthly', getMonthlyData);

module.exports = router;
