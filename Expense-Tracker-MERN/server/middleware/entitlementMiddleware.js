const Subscription = require('../models/Subscription');
const User = require('../models/User');
const Budget = require('../models/Budget');
const Goal = require('../models/Goal');
const { getPlanById } = require('../config/plans');
const { notifyAccountEvent } = require('../services/notificationService');

const ACTIVE_ACCESS_STATUSES = new Set(['active', 'trialing']);

/**
 * Resolve effective plan & entitlements from MongoDB (never frontend state),
 * cleanly expiring elapsed billing periods without deleting any user financial records.
 */
async function resolveUserSubscription(userDoc) {
  if (!userDoc) {
    const freePlan = getPlanById('free');
    return {
      planId: freePlan.id,
      planName: freePlan.name,
      status: 'active',
      billingCycle: null,
      currentPeriodEnd: null,
      pendingPlanId: null,
      entitlements: freePlan.entitlements,
      limits: freePlan.limits,
      subscription: null,
    };
  }

  // Demo workspace receives showcase entitlements without affecting live billing tables
  if (userDoc.isDemo || userDoc.accountType === 'demo') {
    const proPlan = getPlanById('pro');
    return {
      planId: 'free',
      planName: 'Free (Demo Showcase)',
      status: 'active',
      billingCycle: null,
      currentPeriodEnd: null,
      pendingPlanId: null,
      entitlements: proPlan.entitlements,
      limits: proPlan.limits,
      subscription: null,
    };
  }

  const now = new Date();
  const activePaidSub = await Subscription.findOne({
    user: userDoc._id,
    planId: { $in: ['pro', 'premium'] },
    $or: [
      { status: { $in: ['active', 'trialing'] } },
      { status: 'cancelled', cancelAtPeriodEnd: true, currentPeriodEnd: { $gt: now } },
    ],
  }).sort({ currentPeriodEnd: -1, updatedAt: -1 });

  const latestSub =
    activePaidSub ||
    (await Subscription.findOne({ user: userDoc._id }).sort({ updatedAt: -1, createdAt: -1 }));

  let effectivePlanId = userDoc.subscription?.planId || 'free';
  let effectiveStatus = userDoc.subscription?.status || 'active';
  let billingCycle = userDoc.subscription?.billingCycle || latestSub?.billingCycle || null;
  let currentPeriodEnd = userDoc.subscription?.currentPeriodEnd || latestSub?.currentPeriodEnd || null;
  const pendingPlanId = userDoc.subscription?.pendingPlanId || null;

  if (latestSub) {
    const subEnded = latestSub.currentPeriodEnd && new Date(latestSub.currentPeriodEnd) <= now;
    const paidWithRemainingWindow =
      latestSub.planId !== 'free' &&
      (ACTIVE_ACCESS_STATUSES.has(latestSub.status) ||
        (latestSub.status === 'cancelled' && latestSub.cancelAtPeriodEnd && !subEnded));

    if ((ACTIVE_ACCESS_STATUSES.has(latestSub.status) || latestSub.status === 'cancelled') && subEnded && latestSub.planId !== 'free') {
      if (latestSub.status !== 'expired') {
        latestSub.status = 'expired';
        latestSub.autoRenew = false;
        latestSub.events.push({
          event: 'subscription_expired',
          detail: 'Subscription billing period ended; user downgraded to Free tier with all financial records preserved.',
        });
        await latestSub.save();

        await User.findByIdAndUpdate(userDoc._id, {
          $set: {
            'subscription.planId': 'free',
            'subscription.status': 'expired',
            'subscription.currentPeriodEnd': latestSub.currentPeriodEnd,
          },
        });

        await notifyAccountEvent(
          userDoc._id,
          'security_alert',
          'Subscription expired',
          'Your paid billing period has ended and your account reverted to the Free plan. All your transactions, budgets, and goals remain intact.',
          'warning',
          '/billing',
          `sub_expired:${latestSub._id}`
        );
      }

      effectivePlanId = 'free';
      effectiveStatus = 'expired';
      currentPeriodEnd = latestSub.currentPeriodEnd;
    } else if (paidWithRemainingWindow) {
      effectivePlanId = latestSub.planId;
      effectiveStatus = latestSub.status;
      billingCycle = latestSub.billingCycle;
      currentPeriodEnd = latestSub.currentPeriodEnd;

      if (
        userDoc.subscription?.planId !== effectivePlanId ||
        userDoc.subscription?.status !== effectiveStatus
      ) {
        await User.findByIdAndUpdate(userDoc._id, {
          $set: {
            'subscription.planId': effectivePlanId,
            'subscription.status': effectiveStatus,
            'subscription.billingCycle': billingCycle,
            'subscription.currentPeriodEnd': currentPeriodEnd,
          },
        });
      }
    } else {
      // Pending, failed, chargeback, expired, or immediate cancellation
      if (latestSub.status === 'pending') {
        effectivePlanId = userDoc.subscription?.planId && userDoc.subscription.planId !== 'free' && ACTIVE_ACCESS_STATUSES.has(userDoc.subscription?.status)
          ? userDoc.subscription.planId
          : 'free';
        effectiveStatus = 'pending';
      } else if (['failed', 'chargeback', 'expired', 'cancelled', 'past_due'].includes(latestSub.status)) {
        effectivePlanId = 'free';
        effectiveStatus = latestSub.status;
        if (userDoc.subscription?.planId !== 'free') {
          await User.findByIdAndUpdate(userDoc._id, {
            $set: {
              'subscription.planId': 'free',
              'subscription.status': latestSub.status,
            },
          });
        }
      }
    }
  } else if (effectivePlanId !== 'free' && userDoc.subscription?.currentPeriodEnd && new Date(userDoc.subscription.currentPeriodEnd) <= now) {
    effectivePlanId = 'free';
    effectiveStatus = 'expired';
    await User.findByIdAndUpdate(userDoc._id, {
      $set: {
        'subscription.planId': 'free',
        'subscription.status': 'expired',
      },
    });
  }

  const plan = getPlanById(effectivePlanId) || getPlanById('free');

  return {
    planId: plan.id,
    planName: plan.name,
    status: effectiveStatus,
    billingCycle,
    currentPeriodEnd,
    pendingPlanId,
    entitlements: plan.entitlements,
    limits: plan.limits,
    subscription: latestSub ? latestSub.toObject() : null,
  };
}

/**
 * Middleware factory requiring a specific boolean entitlement flag from the user's verified plan.
 */
function requireEntitlement(featureKey, requiredPlanName = 'Pro') {
  return async (req, res, next) => {
    try {
      const resolved = await resolveUserSubscription(req.user);
      req.subscriptionInfo = resolved;

      if (resolved.entitlements && resolved.entitlements[featureKey]) {
        return next();
      }

      return res.status(403).json({
        code: 'UPGRADE_REQUIRED',
        feature: featureKey,
        requiredPlan: requiredPlanName,
        currentPlan: resolved.planId,
        currentStatus: resolved.status,
        upgradeUrl: '/billing',
        message: `This feature requires the ${requiredPlanName} plan. You are currently on the ${resolved.planName} plan.`,
      });
    } catch (error) {
      return res.status(500).json({ message: 'Failed to verify subscription entitlements.' });
    }
  };
}

/**
 * Middleware factory enforcing creation limits (e.g., Free plan maxBudgets / maxGoals).
 */
function enforceResourceLimit(resourceType) {
  return async (req, res, next) => {
    try {
      const resolved = await resolveUserSubscription(req.user);
      req.subscriptionInfo = resolved;

      if (resourceType === 'budget') {
        const max = resolved.limits?.maxBudgets;
        if (max !== null && max !== undefined) {
          const currentCount = await Budget.countDocuments({ user: req.user._id });
          if (currentCount >= max) {
            return res.status(403).json({
              code: 'UPGRADE_REQUIRED',
              resourceType: 'budget',
              limit: max,
              currentCount,
              requiredPlan: 'Pro',
              currentPlan: resolved.planId,
              upgradeUrl: '/billing',
              message: `Free plan limit reached (${currentCount}/${max} budgets). Upgrade to Pro for unlimited budgets.`,
            });
          }
        }
      } else if (resourceType === 'goal') {
        const max = resolved.limits?.maxGoals;
        if (max !== null && max !== undefined) {
          const currentCount = await Goal.countDocuments({ user: req.user._id });
          if (currentCount >= max) {
            return res.status(403).json({
              code: 'UPGRADE_REQUIRED',
              resourceType: 'goal',
              limit: max,
              currentCount,
              requiredPlan: 'Pro',
              currentPlan: resolved.planId,
              upgradeUrl: '/billing',
              message: `Free plan limit reached (${currentCount}/${max} savings goals). Upgrade to Pro for unlimited savings goals.`,
            });
          }
        }
      }

      return next();
    } catch (error) {
      return res.status(500).json({ message: 'Failed to check plan resource limits.' });
    }
  };
}

module.exports = {
  resolveUserSubscription,
  requireEntitlement,
  enforceResourceLimit,
};
