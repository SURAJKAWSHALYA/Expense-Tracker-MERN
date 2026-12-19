const User = require('../models/User');
const Subscription = require('../models/Subscription');
const PaymentTransaction = require('../models/PaymentTransaction');
const LegalConsent = require('../models/LegalConsent');
const AdminAuditLog = require('../models/AdminAuditLog');
const { PLANS } = require('../config/plans');
const { sendExpiringReminders } = require('./billingController');

// @desc    Admin overview: registered users, subscriptions, payment records, failed payments & audit logs
// @route   GET /api/admin/overview
// @access  Private (Admin only)
const getAdminOverview = async (req, res) => {
  try {
    const [
      users,
      subscriptions,
      payments,
      failedPayments,
      consentsCount,
      auditLogs,
    ] = await Promise.all([
      User.find({})
        .select('fullName email authProvider isVerified role accountType isDemo subscription createdAt')
        .sort({ createdAt: -1 })
        .limit(100)
        .lean(),
      Subscription.find({})
        .populate('user', 'fullName email')
        .sort({ createdAt: -1 })
        .limit(100)
        .lean(),
      PaymentTransaction.find({})
        .populate('user', 'fullName email')
        .sort({ createdAt: -1 })
        .limit(100)
        .lean(),
      PaymentTransaction.find({ status: { $in: ['failed', 'chargeback'] } })
        .populate('user', 'fullName email')
        .sort({ createdAt: -1 })
        .limit(50)
        .lean(),
      LegalConsent.countDocuments({}),
      AdminAuditLog.find({})
        .populate('adminUser', 'fullName email')
        .sort({ createdAt: -1 })
        .limit(40)
        .lean(),
    ]);

    const summary = {
      totalUsers: await User.countDocuments({}),
      verifiedUsers: await User.countDocuments({ isVerified: true }),
      activePaidSubscriptions: await Subscription.countDocuments({
        status: { $in: ['active', 'trialing'] },
        planId: { $in: ['pro', 'premium'] },
      }),
      totalPaymentTransactions: await PaymentTransaction.countDocuments({}),
      failedPaymentCount: await PaymentTransaction.countDocuments({
        status: { $in: ['failed', 'chargeback'] },
      }),
      legalConsentsRecorded: consentsCount,
    };

    await AdminAuditLog.create({
      adminUser: req.user._id,
      action: 'VIEW_ADMIN_BILLING_OVERVIEW',
      targetType: 'System',
      detail: 'Viewed registered users, subscription statuses, and payment ledger.',
    });

    return res.status(200).json({
      success: true,
      data: {
        summary,
        plans: PLANS,
        users,
        subscriptions,
        payments,
        failedPayments,
        auditLogs,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load admin overview', error: error.message });
  }
};

// @desc    Trigger subscription expiry notifications for accounts expiring within 3 days
// @route   POST /api/admin/notify-expiring
// @access  Private (Admin only)
const triggerExpiringNotifications = async (req, res) => {
  try {
    const sentCount = await sendExpiringReminders();
    await AdminAuditLog.create({
      adminUser: req.user._id,
      action: 'TRIGGER_EXPIRING_REMINDERS',
      targetType: 'Subscription',
      detail: `Sent ${sentCount} subscription expiry reminder email(s).`,
    });
    return res.status(200).json({ success: true, sentCount });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to trigger expiry notifications', error: error.message });
  }
};

module.exports = {
  getAdminOverview,
  triggerExpiringNotifications,
};
