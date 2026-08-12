const express = require('express');
const router = express.Router();
const { getBudgetSummary, createBudget } = require('../controllers/budgetController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, getBudgetSummary)
    .post(protect, createBudget);

module.exports = router;
