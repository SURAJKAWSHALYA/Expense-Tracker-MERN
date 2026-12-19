const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getPlans,
  getMySubscription,
  createCheckoutSession,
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

// Authenticated subscription routes
router.get('/subscription', protect, getMySubscription);
router.post('/checkout', protect, createCheckoutSession);
router.post('/cancel', protect, cancelSubscription);

module.exports = router;
