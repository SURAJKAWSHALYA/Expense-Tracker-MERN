const crypto = require('crypto');
const moment = require('moment');
const {
  PLANS,
  CURRENCY,
  SUPPORT_EMAIL,
  LEGAL_TERMS_VERSION,
  LEGAL_PRIVACY_VERSION,
  getPlanById,
} = require('../config/plans');
const Subscription = require('../models/Subscription');
const PaymentTransaction = require('../models/PaymentTransaction');
const LegalConsent = require('../models/LegalConsent');
const User = require('../models/User');
const ContactMessage = require('../models/ContactMessage');
const {
  getPayHereConfig,
  verifyNotifySignature,
  buildPayHereCheckoutParams,
  sanitizeNotifyPayload,
} = require('../services/payhereService');
const { notifyAccountEvent } = require('../services/notificationService');
const { resolveUserSubscription } = require('../middleware/entitlementMiddleware');
const {
  sendPaymentSuccessEmail,
  sendPaymentFailedEmail,
  sendSubscriptionActivatedEmail,
  sendSubscriptionRenewedEmail,
  sendSubscriptionCancelledEmail,
  sendSubscriptionExpiringEmail,
} = require('../utils/emailService');

function generateOrderId() {
  return `CKLK-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

function generateSubscriptionCode() {
  return `SUB-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

/**
 * Shared server-side order + PayHere checkout generator. Never activates paid tier.
 */
async function createPendingPayHereOrder({
  user,
  plan,
  billingCycle = 'monthly',
  paymentMode = 'one_time',
  eventLabel = 'checkout_initiated',
}) {
  const amount = billingCycle === 'yearly' ? plan.pricing.yearly : plan.pricing.monthly;
  const orderId = generateOrderId();
  const subscriptionCode = generateSubscriptionCode();

  const subscription = await Subscription.create({
    user: user._id,
    planId: plan.id,
    billingCycle,
    paymentMode,
    provider: 'payhere',
    status: 'pending',
    subscriptionCode,
    amount,
    currency: plan.pricing.currency,
    orderId,
    autoRenew: paymentMode === 'recurring',
    events: [
      {
        event: eventLabel,
        detail: `${plan.name} (${billingCycle}, ${paymentMode}) checkout initiated`,
      },
    ],
  });

  await PaymentTransaction.create({
    user: user._id,
    subscription: subscription._id,
    orderId,
    provider: 'payhere',
    planId: plan.id,
    billingCycle,
    amount,
    currency: plan.pricing.currency,
    status: 'pending',
    verified: false,
  });

  await User.findByIdAndUpdate(user._id, {
    $set: {
      'subscription.pendingPlanId': plan.id,
    },
  });

  const checkout = buildPayHereCheckoutParams({
    user,
    plan,
    billingCycle,
    paymentMode,
    orderId,
    amount,
  });

  return { subscription, checkout };
}

// @desc    Get centralized pricing plans, legal versions, and PayHere configuration status
// @route   GET /api/billing/plans
// @access  Public
const getPlans = async (req, res) => {
  const payhere = getPayHereConfig();
  res.status(200).json({
    success: true,
    currency: CURRENCY,
    supportEmail: SUPPORT_EMAIL,
    legalVersions: {
      terms: LEGAL_TERMS_VERSION,
      privacy: LEGAL_PRIVACY_VERSION,
    },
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

// @desc    Get current authenticated user's verified subscription, entitlements & recent payments
// @route   GET /api/billing/subscription
// @access  Private
const getMySubscription = async (req, res) => {
  try {
    const resolved = await resolveUserSubscription(req.user);
    const recentTransactions = await PaymentTransaction.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    res.status(200).json({
      success: true,
      data: {
        ...resolved,
        recentTransactions,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load subscription', error: error.message });
  }
};

// @desc    Get complete billing history (subscriptions, payment transactions, consent records)
// @route   GET /api/billing/history
// @access  Private
const getBillingHistory = async (req, res) => {
  try {
    const [subscriptions, transactions, consents] = await Promise.all([
      Subscription.find({ user: req.user._id }).sort({ createdAt: -1 }).lean(),
      PaymentTransaction.find({ user: req.user._id }).sort({ createdAt: -1 }).lean(),
      LegalConsent.find({ user: req.user._id }).sort({ acceptedAt: -1 }).lean(),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        subscriptions,
        transactions,
        consents,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load billing history', error: error.message });
  }
};

// @desc    Fetch server-verified payment & order status strictly scoped to req.user
// @route   GET /api/billing/orders/:orderId
// @access  Private
const getOrderStatus = async (req, res) => {
  try {
    const orderId = String(req.params.orderId || '').trim();
    if (!orderId) {
      return res.status(400).json({ message: 'Order ID is required.' });
    }

    const subscription = await Subscription.findOne({
      orderId,
      user: req.user._id,
    }).lean();

    if (!subscription) {
      return res.status(404).json({ message: 'Payment order not found for your account.' });
    }

    const latestTx = await PaymentTransaction.findOne({
      orderId,
      user: req.user._id,
    })
      .sort({ verified: -1, updatedAt: -1, createdAt: -1 })
      .lean();

    const plan = getPlanById(subscription.planId) || getPlanById('free');
    const resolved = await resolveUserSubscription(req.user);

    return res.status(200).json({
      success: true,
      data: {
        orderId: subscription.orderId,
        subscriptionCode: subscription.subscriptionCode || null,
        planId: subscription.planId,
        planName: plan.name,
        billingCycle: subscription.billingCycle,
        paymentMode: subscription.paymentMode,
        amount: subscription.amount,
        currency: subscription.currency,
        subscriptionStatus: subscription.status,
        paymentStatus: latestTx?.status || subscription.status,
        verified: Boolean(latestTx?.verified),
        verifiedAt: latestTx?.verifiedAt || null,
        payherePaymentId: latestTx?.paymentId || subscription.payherePaymentId || '',
        currentPeriodStart: subscription.currentPeriodStart,
        currentPeriodEnd: subscription.currentPeriodEnd,
        renewalDate: subscription.renewalDate || subscription.currentPeriodEnd,
        failureReason: latestTx?.failureReason || '',
        activeAccountSubscription: resolved,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to verify order status', error: error.message });
  }
};

// @desc    Initialize PayHere checkout order (never activates paid plan from frontend)
// @route   POST /api/billing/checkout
// @access  Private
const createCheckoutSession = async (req, res) => {
  try {
    const {
      planId,
      billingCycle = 'monthly',
      paymentMode = 'one_time',
      termsAccepted,
      privacyAccepted,
    } = req.body || {};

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

    if (termsAccepted && privacyAccepted) {
      await LegalConsent.create({
        user: req.user._id,
        email: req.user.email,
        termsVersion: LEGAL_TERMS_VERSION,
        privacyVersion: LEGAL_PRIVACY_VERSION,
        termsAccepted: true,
        privacyAccepted: true,
        ipAddress: req.ip || '',
        userAgent: String(req.headers['user-agent'] || '').slice(0, 250),
        source: 'upgrade',
      });
    }

    const { subscription, checkout } = await createPendingPayHereOrder({
      user: req.user,
      plan,
      billingCycle,
      paymentMode,
      eventLabel: 'checkout_initiated',
    });

    return res.status(201).json({
      success: true,
      configured: true,
      orderId: subscription.orderId,
      subscriptionCode: subscription.subscriptionCode,
      status: subscription.status,
      checkout,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create checkout session', error: error.message });
  }
};

// @desc    Explicitly upgrade, renew, or downgrade plan with consent
// @route   POST /api/billing/change-plan
// @access  Private
const changePlan = async (req, res) => {
  try {
    const {
      targetPlanId,
      billingCycle = 'monthly',
      paymentMode = 'one_time',
      confirmDowngrade = false,
    } = req.body || {};

    const targetPlan = getPlanById(targetPlanId);
    if (!targetPlan) {
      return res.status(400).json({ message: 'Invalid target plan selected.' });
    }

    if (targetPlan.id === 'free') {
      if (!confirmDowngrade) {
        return res.status(400).json({
          message: 'Please explicitly confirm downgrading to the Free plan.',
        });
      }

      const activeSubs = await Subscription.find({
        user: req.user._id,
        status: { $in: ['active', 'trialing', 'pending'] },
      }).sort({ createdAt: -1 });

      for (const sub of activeSubs) {
        sub.autoRenew = false;
        if (sub.status === 'pending') {
          sub.status = 'cancelled';
        } else {
          sub.cancelAtPeriodEnd = true;
          sub.cancelledAt = new Date();
          if (!sub.currentPeriodEnd || new Date(sub.currentPeriodEnd) <= new Date()) {
            sub.status = 'cancelled';
          }
        }
        sub.events.push({
          event: 'plan_downgraded_to_free',
          detail: 'User scheduled downgrade to Free tier; financial data preserved.',
        });
        await sub.save();
      }

      await User.findByIdAndUpdate(req.user._id, {
        $set: {
          'subscription.planId': 'free',
          'subscription.status': activeSubs.length > 0 ? 'cancelled' : 'active',
          'subscription.pendingPlanId': null,
        },
      });

      const resolved = await resolveUserSubscription(await User.findById(req.user._id));
      await sendSubscriptionCancelledEmail(req.user.email, {
        planName: activeSubs[0]?.planId?.toUpperCase() || 'Paid',
        periodEnd: activeSubs[0]?.currentPeriodEnd || null,
      });

      return res.status(200).json({
        success: true,
        action: 'downgraded',
        message: 'Subscription downgraded to Free. All your financial records remain intact.',
        data: resolved,
      });
    }

    // Upgrading or renewing a paid tier always requires verified PayHere checkout
    const payhere = getPayHereConfig();
    if (!payhere.configured) {
      return res.status(503).json({
        configured: false,
        message:
          'PayHere merchant credentials are not configured on this server yet. Paid upgrades require verified PayHere settlement.',
      });
    }

    if (!['monthly', 'yearly'].includes(billingCycle) || !['one_time', 'recurring'].includes(paymentMode)) {
      return res.status(400).json({ message: 'Invalid billing cycle or payment mode.' });
    }

    const { subscription, checkout } = await createPendingPayHereOrder({
      user: req.user,
      plan: targetPlan,
      billingCycle,
      paymentMode,
      eventLabel: 'plan_change_checkout_initiated',
    });

    return res.status(201).json({
      success: true,
      action: 'checkout_required',
      configured: true,
      orderId: subscription.orderId,
      checkout,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to process plan change', error: error.message });
  }
};

// @desc    PayHere server-to-server webhook callback (sole authority for plan activation)
// @route   POST /api/billing/payhere-notify
// @access  Public (verified cryptographically via PayHere md5sig)
const handlePayHereWebhook = async (req, res) => {
  try {
    const payload = req.body || {};

    if (!verifyNotifySignature(payload)) {
      return res.status(400).json({ message: 'Invalid PayHere webhook signature or merchant ID.' });
    }

    const {
      order_id,
      payment_id,
      subscription_id,
      status_code,
      payhere_amount,
      payhere_currency,
      status_message,
    } = payload;

    const subscription = await Subscription.findOne({ orderId: order_id });
    if (!subscription) {
      return res.status(404).json({ message: 'Subscription order not found.' });
    }

    const codeStr = String(status_code);
    const paymentIdStr = payment_id ? String(payment_id).trim() : '';
    const subIdStr = subscription_id ? String(subscription_id).trim() : '';
    const plan = getPlanById(subscription.planId) || getPlanById('pro');

    // Idempotent duplicate protection: ignore re-delivered identical payment notifications
    if (paymentIdStr) {
      const existingVerified = await PaymentTransaction.findOne({
        provider: 'payhere',
        paymentId: paymentIdStr,
        statusCode: codeStr,
        verified: true,
      }).lean();
      if (existingVerified) {
        return res.status(200).json({ received: true, duplicate: true });
      }
    } else if (
      codeStr === '2' &&
      subscription.paymentMode === 'one_time' &&
      subscription.status === 'active' &&
      subscription.events.some((e) => e.event === 'payment_succeeded')
    ) {
      return res.status(200).json({ received: true, duplicate: true });
    }

    subscription.lastStatusCode = codeStr;
    if (paymentIdStr) subscription.payherePaymentId = paymentIdStr;
    if (subIdStr) subscription.payhereSubscriptionId = subIdStr;

    const paidAmount = Number(payhere_amount);
    const currencyMatches = String(payhere_currency || '').toUpperCase() === subscription.currency;
    const amountMatches = Number.isFinite(paidAmount) && Math.abs(paidAmount - subscription.amount) < 0.01;
    const user = await User.findById(subscription.user).select('email fullName subscription');

    if (codeStr === '2') {
      if (!amountMatches || !currencyMatches) {
        subscription.events.push({
          event: 'amount_currency_mismatch',
          statusCode: codeStr,
          detail: `Expected ${subscription.currency} ${subscription.amount.toFixed(2)}, got ${payhere_currency} ${payhere_amount}`,
        });
        await subscription.save();

        await PaymentTransaction.create({
          user: subscription.user,
          subscription: subscription._id,
          orderId: subscription.orderId,
          paymentId: paymentIdStr,
          payhereSubscriptionId: subIdStr,
          provider: 'payhere',
          planId: subscription.planId,
          billingCycle: subscription.billingCycle,
          amount: Number.isFinite(paidAmount) ? paidAmount : 0,
          currency: String(payhere_currency || subscription.currency).toUpperCase(),
          statusCode: codeStr,
          status: 'failed',
          verified: false,
          failureReason: 'Amount or currency mismatch against server order.',
          rawSummary: sanitizeNotifyPayload(payload),
        });

        return res.status(400).json({ message: 'Payment amount or currency does not match order.' });
      }

      const isRenewal = subscription.events.some((e) => e.event === 'payment_succeeded');
      const now = new Date();
      const baseStart =
        isRenewal && subscription.currentPeriodEnd && new Date(subscription.currentPeriodEnd) > now
          ? new Date(subscription.currentPeriodEnd)
          : now;
      const periodEnd = moment(baseStart)
        .add(1, subscription.billingCycle === 'yearly' ? 'year' : 'month')
        .toDate();

      subscription.status = 'active';
      subscription.currentPeriodStart = isRenewal ? subscription.currentPeriodStart || now : now;
      subscription.currentPeriodEnd = periodEnd;
      subscription.renewalDate = periodEnd;
      subscription.cancelAtPeriodEnd = false;
      subscription.events.push({
        event: isRenewal ? 'subscription_renewed' : 'payment_succeeded',
        statusCode: codeStr,
        detail: `Verified PayHere payment (${payhere_currency} ${paidAmount.toFixed(2)})`,
      });
      await subscription.save();

      // Update initial pending tx on first success, or create a new ledger row for renewals
      const pendingTx = !isRenewal
        ? await PaymentTransaction.findOne({ orderId: subscription.orderId, status: 'pending' })
        : null;

      if (pendingTx) {
        pendingTx.paymentId = paymentIdStr;
        pendingTx.payhereSubscriptionId = subIdStr;
        pendingTx.statusCode = codeStr;
        pendingTx.status = 'succeeded';
        pendingTx.verified = true;
        pendingTx.verifiedAt = new Date();
        pendingTx.rawSummary = sanitizeNotifyPayload(payload);
        await pendingTx.save();
      } else {
        await PaymentTransaction.create({
          user: subscription.user,
          subscription: subscription._id,
          orderId: subscription.orderId,
          paymentId: paymentIdStr,
          payhereSubscriptionId: subIdStr,
          provider: 'payhere',
          planId: subscription.planId,
          billingCycle: subscription.billingCycle,
          amount: paidAmount,
          currency: subscription.currency,
          statusCode: codeStr,
          status: 'succeeded',
          verified: true,
          verifiedAt: new Date(),
          rawSummary: sanitizeNotifyPayload(payload),
        });
      }

      await User.findByIdAndUpdate(subscription.user, {
        $set: {
          'subscription.planId': subscription.planId,
          'subscription.status': 'active',
          'subscription.billingCycle': subscription.billingCycle,
          'subscription.currentPeriodEnd': periodEnd,
          'subscription.pendingPlanId': null,
          planIntent: { planId: null, billingCycle: null, paymentMode: null },
        },
      });

      await notifyAccountEvent(
        subscription.user,
        'security_alert',
        isRenewal ? `Plan renewed: ${plan.name}` : `Plan activated: ${plan.name}`,
        `Verified PayHere payment received (${subscription.currency} ${paidAmount.toLocaleString()}). Valid until ${periodEnd.toLocaleDateString()}.`,
        'success',
        '/billing',
        `${isRenewal ? 'sub_renewed' : 'sub_activated'}:${subscription.orderId}:${paymentIdStr || codeStr}`
      );

      if (user?.email) {
        await sendPaymentSuccessEmail(user.email, {
          planName: plan.name,
          amount: paidAmount,
          currency: subscription.currency,
          orderId: subscription.orderId,
          billingCycle: subscription.billingCycle,
          periodEnd,
        });
        if (isRenewal) {
          await sendSubscriptionRenewedEmail(user.email, {
            planName: plan.name,
            amount: paidAmount,
            currency: subscription.currency,
            orderId: subscription.orderId,
            periodEnd,
          });
        } else {
          await sendSubscriptionActivatedEmail(user.email, {
            planName: plan.name,
            billingCycle: subscription.billingCycle,
            periodEnd,
          });
        }
      }
    } else if (codeStr === '-1') {
      subscription.status = 'cancelled';
      subscription.cancelledAt = new Date();
      subscription.events.push({ event: 'payment_cancelled', statusCode: codeStr, detail: 'Cancelled at PayHere' });
      await subscription.save();

      await PaymentTransaction.findOneAndUpdate(
        { orderId: subscription.orderId, status: 'pending' },
        {
          $set: {
            paymentId: paymentIdStr,
            statusCode: codeStr,
            status: 'cancelled',
            verified: true,
            verifiedAt: new Date(),
            failureReason: 'Payment cancelled by user at PayHere.',
            rawSummary: sanitizeNotifyPayload(payload),
          },
        }
      );

      await User.findByIdAndUpdate(subscription.user, {
        $set: { 'subscription.pendingPlanId': null },
      });
    } else if (codeStr === '-2' || codeStr === '-3') {
      const nextStatus = codeStr === '-3' ? 'chargeback' : 'failed';
      subscription.status = nextStatus;
      subscription.events.push({
        event: codeStr === '-3' ? 'payment_chargeback' : 'payment_failed',
        statusCode: codeStr,
        detail: status_message || 'Payment failed or charged back at gateway',
      });
      await subscription.save();

      const updatedTx = await PaymentTransaction.findOneAndUpdate(
        { orderId: subscription.orderId, status: 'pending' },
        {
          $set: {
            paymentId: paymentIdStr,
            statusCode: codeStr,
            status: nextStatus,
            verified: true,
            verifiedAt: new Date(),
            failureReason: status_message || 'Payment failed or charged back.',
            rawSummary: sanitizeNotifyPayload(payload),
          },
        }
      );
      if (!updatedTx) {
        await PaymentTransaction.create({
          user: subscription.user,
          subscription: subscription._id,
          orderId: subscription.orderId,
          paymentId: paymentIdStr,
          provider: 'payhere',
          planId: subscription.planId,
          billingCycle: subscription.billingCycle,
          amount: subscription.amount,
          currency: subscription.currency,
          statusCode: codeStr,
          status: nextStatus,
          verified: true,
          verifiedAt: new Date(),
          failureReason: status_message || 'Payment failed or charged back.',
          rawSummary: sanitizeNotifyPayload(payload),
        });
      }

      // Only reset active paid tier on chargeback or if user has no other valid active paid subscription
      const anotherActiveSub = await Subscription.findOne({
        user: subscription.user,
        _id: { $ne: subscription._id },
        status: { $in: ['active', 'trialing'] },
        currentPeriodEnd: { $gt: new Date() },
      }).lean();

      if (codeStr === '-3' || !anotherActiveSub) {
        await User.findByIdAndUpdate(subscription.user, {
          $set: {
            'subscription.planId': 'free',
            'subscription.status': nextStatus,
            'subscription.pendingPlanId': null,
          },
        });
      } else {
        await User.findByIdAndUpdate(subscription.user, {
          $set: { 'subscription.pendingPlanId': null },
        });
      }

      await notifyAccountEvent(
        subscription.user,
        'security_alert',
        codeStr === '-3' ? 'Payment chargeback recorded' : 'Payment unsuccessful',
        `Order ${subscription.orderId} could not be settled (${status_message || nextStatus}).`,
        'danger',
        '/billing',
        `pay_fail:${subscription.orderId}:${paymentIdStr || codeStr}`
      );

      if (user?.email) {
        await sendPaymentFailedEmail(user.email, {
          planName: plan.name,
          amount: subscription.amount,
          currency: subscription.currency,
          orderId: subscription.orderId,
          reason: status_message || `Gateway status ${codeStr}`,
        });
      }
    } else {
      subscription.events.push({
        event: 'webhook_received',
        statusCode: codeStr,
        detail: `Pending or informational gateway status ${codeStr}`,
      });
      await subscription.save();
    }

    return res.status(200).json({ received: true });
  } catch (error) {
    return res.status(500).json({ message: 'Webhook processing error', error: error.message });
  }
};

// @desc    Cancel active subscription (stops future auto-renewal cleanly)
// @route   POST /api/billing/cancel
// @access  Private
const cancelSubscription = async (req, res) => {
  try {
    const subscription = await Subscription.findOne({
      user: req.user._id,
      status: { $in: ['active', 'trialing', 'pending'] },
    }).sort({ createdAt: -1 });

    if (!subscription) {
      return res.status(404).json({ message: 'No active or pending subscription found to cancel.' });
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
      $set: {
        'subscription.status': 'cancelled',
        'subscription.pendingPlanId': null,
      },
    });

    await notifyAccountEvent(
      req.user._id,
      'security_alert',
      'Subscription cancellation requested',
      'Auto-renewal has been disabled for your subscription. Your existing financial records remain safe.',
      'warning',
      '/billing'
    );

    const plan = getPlanById(subscription.planId) || getPlanById('pro');
    await sendSubscriptionCancelledEmail(req.user.email, {
      planName: plan.name,
      periodEnd: subscription.currentPeriodEnd,
    });

    return res.status(200).json({
      success: true,
      message: 'Subscription auto-renewal cancelled.',
      data: subscription,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to cancel subscription', error: error.message });
  }
};

// @desc    Send expiration reminders for subscriptions ending within 3 days (internal / admin trigger)
// @route   POST /api/billing/notify-expiring
// @access  Private (Admin via adminRoutes or tested directly)
const sendExpiringReminders = async () => {
  const now = new Date();
  const inThreeDays = moment().add(3, 'days').toDate();
  const expiringSubs = await Subscription.find({
    status: 'active',
    currentPeriodEnd: { $gt: now, $lte: inThreeDays },
    'events.event': { $ne: 'expiring_reminder_sent' },
  }).populate('user', 'email fullName');

  let sentCount = 0;
  for (const sub of expiringSubs) {
    if (sub.user?.email) {
      const plan = getPlanById(sub.planId) || getPlanById('pro');
      await sendSubscriptionExpiringEmail(sub.user.email, {
        planName: plan.name,
        periodEnd: sub.currentPeriodEnd,
      });
      sub.events.push({
        event: 'expiring_reminder_sent',
        detail: `Expiry reminder sent to ${sub.user.email}`,
      });
      await sub.save();
      sentCount += 1;
    }
  }
  return sentCount;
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
      message: `Your message has been received. Our support team (${SUPPORT_EMAIL}) will review it shortly.`,
      id: doc._id,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to submit contact form', error: error.message });
  }
};

module.exports = {
  getPlans,
  getMySubscription,
  getBillingHistory,
  getOrderStatus,
  createCheckoutSession,
  changePlan,
  handlePayHereWebhook,
  cancelSubscription,
  sendExpiringReminders,
  submitContactMessage,
};
