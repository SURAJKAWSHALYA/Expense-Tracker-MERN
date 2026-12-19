const express = require('express');
const router = express.Router();
const { getBudgets, createBudget, updateBudget, deleteBudget } = require('../controllers/budgetController');
const { protect } = require('../middleware/authMiddleware');
const { enforceResourceLimit } = require('../middleware/entitlementMiddleware');

router.route('/')
    .get(protect, getBudgets)
    .post(protect, enforceResourceLimit('budget'), createBudget);

router.route('/:id')
    .put(protect, updateBudget)
    .delete(protect, deleteBudget);

module.exports = router;
