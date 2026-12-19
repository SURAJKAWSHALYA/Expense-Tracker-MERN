const express = require('express');
const router = express.Router();
const { getGoals, createGoal, updateGoal, deleteGoal, addMoney } = require('../controllers/goalController');
const { protect } = require('../middleware/authMiddleware');
const { enforceResourceLimit } = require('../middleware/entitlementMiddleware');

router.route('/')
    .get(protect, getGoals)
    .post(protect, enforceResourceLimit('goal'), createGoal);

router.route('/:id')
    .put(protect, updateGoal)
    .delete(protect, deleteGoal);

router.route('/:id/add-money')
    .put(protect, addMoney);

module.exports = router;
