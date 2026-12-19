const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getPlans,
  getMySubscription,
  getBillingHistory,
  getOrderStatus,
  createCheckoutSession,
  changePlan,
  handlePayHereWebhook,
  cancelSubscription,
  submitContactMessage,
} = require('../controllers/billingController');

// Public pricing plans, contact submission, and PayHere IPN webhook
router.get('/plans', getPlans);
router.post('/contact', submitContactMessage);
router.post(
  '/payhere-notify',
  express.urlencoded({ extended: false }),
  handlePayHereWebhook
);

// Authenticated subscription & verification routes
router.get('/subscription', protect, getMySubscription);
router.get('/history', protect, getBillingHistory);
router.get('/orders/:orderId', protect, getOrderStatus);
router.post('/checkout', protect, createCheckoutSession);
router.post('/change-plan', protect, changePlan);
router.post('/cancel', protect, cancelSubscription);

module.exports = router;
