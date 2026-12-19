const crypto = require('crypto');
const moment = require('moment');
const { PLANS, CURRENCY, getPlanById } = require('../config/plans');
const Subscription = require('../models/Subscription');
const User = require('../models/User');
const ContactMessage = require('../models/ContactMessage');
const {
  getPayHereConfig,
  verifyNotifySignature,
  buildPayHereCheckoutParams,
} = require('../services/payhereService');
const { notifyAccountEvent } = require('../services/notificationService');

// @desc    Get centralized pricing plans and PayHere configuration status
// @route   GET /api/billing/plans
// @access  Public
const getPlans = async (req, res) => {
  const payhere = getPayHereConfig();
  res.status(200).json({
    success: true,
    currency: CURRENCY,
    plans: PLANS,
    paymentGateway: {
      provider: 'PayHere',
      country: 'Sri Lanka',
      mode: payhere.isSandbox ? 'sandbox' : 'live',
      configured: payhere.configured,
      supportsOneTime: true,
      supportsRecurring: true,
    },
  });
};

// @desc    Get current authenticated user's subscription and entitlements
// @route   GET /api/billing/subscription
// @access  Private
const getMySubscription = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('subscription').lean();
    const latestSub = await Subscription.findOne({ user: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    const activePlanId = user?.subscription?.planId || 'free';
    const plan = getPlanById(activePlanId) || getPlanById('free');

    res.status(200).json({
      success: true,
      data: {
        planId: plan.id,
        planName: plan.name,
        entitlements: plan.entitlements,
        limits: plan.limits,
        status: user?.subscription?.status || 'active',
        subscription: latestSub || null,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load subscription', error: error.message });
  }
};

// @desc    Initialize PayHere checkout order (never activates paid plan from frontend)
// @route   POST /api/billing/checkout
// @access  Private
const createCheckoutSession = async (req, res) => {
  try {
    const { planId, billingCycle = 'monthly', paymentMode = 'one_time' } = req.body || {};
    const plan = getPlanById(planId);

    if (!plan || plan.id === 'free') {
      return res.status(400).json({ message: 'Please select a valid paid plan (pro or premium).' });
    }
    if (!['monthly', 'yearly'].includes(billingCycle)) {
      return res.status(400).json({ message: 'Invalid billing cycle. Choose monthly or yearly.' });
    }
    if (!['one_time', 'recurring'].includes(paymentMode)) {
      return res.status(400).json({ message: 'Invalid payment mode. Choose one_time or recurring.' });
    }

    const payhere = getPayHereConfig();
    if (!payhere.configured) {
      return res.status(503).json({
        configured: false,
        message:
          'PayHere merchant credentials (PAYHERE_MERCHANT_ID and PAYHERE_MERCHANT_SECRET) are not configured on the server yet. Subject to PayHere merchant eligibility and configuration.',
      });
    }

    const amount = billingCycle === 'yearly' ? plan.pricing.yearly : plan.pricing.monthly;
    const orderId = `CKLK-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const subscription = await Subscription.create({
      user: req.user._id,
      planId: plan.id,
      billingCycle,
      paymentMode,
      provider: 'payhere',
      status: 'pending',
      amount,
      currency: plan.pricing.currency,
      orderId,
      autoRenew: paymentMode === 'recurring',
      events: [
        {
          event: 'checkout_initiated',
          detail: `${plan.name} (${billingCycle}, ${paymentMode}) checkout initiated`,
        },
      ],
    });

    const checkout = buildPayHereCheckoutParams({
      user: req.user,
      plan,
      billingCycle,
      paymentMode,
      orderId,
      amount,
    });

    return res.status(201).json({
      success: true,
      configured: true,
      orderId: subscription.orderId,
      status: subscription.status,
      checkout,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create checkout session', error: error.message });
  }
};

// @desc    PayHere server-to-server webhook callback (sole authority for plan activation)
// @route   POST /api/billing/payhere-notify
// @access  Public (verified via PayHere md5sig)
const handlePayHereWebhook = async (req, res) => {
  try {
    const payload = req.body || {};

    if (!verifyNotifySignature(payload)) {
      return res.status(400).json({ message: 'Invalid PayHere webhook signature.' });
    }

    const {
      order_id,
      payment_id,
      subscription_id,
      status_code,
      payhere_amount,
      payhere_currency,
    } = payload;

    const subscription = await Subscription.findOne({ orderId: order_id });
    if (!subscription) {
      return res.status(404).json({ message: 'Subscription order not found.' });
    }

    const codeStr = String(status_code);
    subscription.lastStatusCode = codeStr;
    if (payment_id) subscription.payherePaymentId = String(payment_id);
    if (subscription_id) subscription.payhereSubscriptionId = String(subscription_id);

    // Verify paid amount and currency match server record before activating
    const paidAmount = Number(payhere_amount);
    if (
      codeStr === '2' &&
      Number.isFinite(paidAmount) &&
      Math.abs(paidAmount - subscription.amount) < 0.01 &&
      String(payhere_currency).toUpperCase() === subscription.currency
    ) {
      const periodStart = new Date();
      const periodEnd = moment(periodStart)
        .add(1, subscription.billingCycle === 'yearly' ? 'year' : 'month')
        .toDate();

      subscription.status = 'active';
      subscription.currentPeriodStart = periodStart;
      subscription.currentPeriodEnd = periodEnd;
      subscription.cancelAtPeriodEnd = false;
      subscription.events.push({
        event: subscription.events.some((e) => e.event === 'payment_succeeded')
          ? 'subscription_renewed'
          : 'payment_succeeded',
        statusCode: codeStr,
        detail: `Verified PayHere payment (${payhere_currency} ${paidAmount.toFixed(2)})`,
      });
      await subscription.save();

      await User.findByIdAndUpdate(subscription.user, {
        $set: {
          'subscription.planId': subscription.planId,
          'subscription.status': 'active',
        },
      });

      await notifyAccountEvent(
        subscription.user,
        'security_alert',
        `Plan activated: ${subscription.planId.toUpperCase()}`,
        `Verified PayHere payment received (${subscription.currency} ${paidAmount.toLocaleString()}).`,
        'success',
        '/pricing'
      );
    } else if (codeStr === '-1') {
      subscription.status = 'cancelled';
      subscription.cancelledAt = new Date();
      subscription.events.push({ event: 'payment_cancelled', statusCode: codeStr, detail: 'Cancelled at PayHere' });
      await subscription.save();
    } else if (codeStr === '-2' || codeStr === '-3') {
      subscription.status = codeStr === '-3' ? 'chargeback' : 'failed';
      subscription.events.push({
        event: codeStr === '-3' ? 'payment_chargeback' : 'payment_failed',
        statusCode: codeStr,
        detail: 'Payment failed or charged back',
      });
      await subscription.save();

      await User.findByIdAndUpdate(subscription.user, {
        $set: {
          'subscription.planId': 'free',
          'subscription.status': subscription.status,
        },
      });
    } else {
      subscription.events.push({
        event: 'webhook_received',
        statusCode: codeStr,
        detail: `Unhandled or pending status code ${codeStr}`,
      });
      await subscription.save();
    }

    return res.status(200).json({ received: true });
  } catch (error) {
    return res.status(500).json({ message: 'Webhook processing error', error: error.message });
  }
};

// @desc    Cancel active subscription (stops future renewal)
// @route   POST /api/billing/cancel
// @access  Private
const cancelSubscription = async (req, res) => {
  try {
    const subscription = await Subscription.findOne({
      user: req.user._id,
      status: { $in: ['active', 'pending'] },
    }).sort({ createdAt: -1 });

    if (!subscription) {
      return res.status(404).json({ message: 'No active subscription found to cancel.' });
    }

    subscription.autoRenew = false;
    subscription.cancelAtPeriodEnd = true;
    subscription.cancelledAt = new Date();
    if (subscription.status === 'pending') {
      subscription.status = 'cancelled';
    }
    subscription.events.push({
      event: 'subscription_cancelled_by_user',
      detail: 'Auto-renewal disabled by account holder',
    });
    await subscription.save();

    await User.findByIdAndUpdate(req.user._id, {
      $set: { 'subscription.status': 'cancelled' },
    });

    await notifyAccountEvent(
      req.user._id,
      'security_alert',
      'Subscription cancellation requested',
      'Auto-renewal has been disabled for your subscription.',
      'warning',
      '/pricing'
    );

    return res.status(200).json({
      success: true,
      message: 'Subscription renewal cancelled.',
      data: subscription,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to cancel subscription', error: error.message });
  }
};

// @desc    Submit public contact/support message
// @route   POST /api/billing/contact
// @access  Public
const submitContactMessage = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body || {};
    if (!String(name || '').trim() || !String(email || '').trim() || !String(subject || '').trim() || !String(message || '').trim()) {
      return res.status(400).json({ message: 'Please fill in name, email, subject, and message.' });
    }
    if (!/\S+@\S+\.\S+/.test(String(email).trim())) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }

    const doc = await ContactMessage.create({
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      subject: String(subject).trim(),
      message: String(message).trim(),
      user: req.user?._id || null,
    });

    return res.status(201).json({
      success: true,
      message: 'Your message has been received. Our support team will review it shortly.',
      id: doc._id,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to submit contact form', error: error.message });
  }
};

module.exports = {
  getPlans,
  getMySubscription,
  createCheckoutSession,
  handlePayHereWebhook,
  cancelSubscription,
  submitContactMessage,
};
