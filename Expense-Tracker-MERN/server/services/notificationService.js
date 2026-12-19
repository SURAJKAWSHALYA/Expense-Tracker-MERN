const mongoose = require('mongoose');
const Notification = require('../models/Notification');
const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');
const User = require('../models/User');

function formatMoney(amount, currency = 'LKR') {
  const num = Number(amount) || 0;
  const code = String(currency || 'LKR').toUpperCase();
  return `${code} ${num.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
}

async function resolveUserCurrency(userId, explicitCurrency) {
  if (explicitCurrency) return explicitCurrency;
  const u = await User.findById(userId).select('currency').lean();
  return u?.currency || 'LKR';
}

const CATEGORY_PREFERENCE_KEY = {
  budget: 'budgetAlerts',
  expense: 'expenseNotifications',
  income: 'incomeNotifications',
  goal: 'goalNotifications',
  account: 'accountNotifications',
};

/**
 * Persist a notification for a user, respecting user notification preferences
 * and deduplicating cleanly when eventKey is supplied.
 */
async function createNotification({
  userId,
  type,
  category,
  title,
  message,
  severity = 'info',
  link = '/dashboard',
  eventKey,
  metadata = {},
}) {
  if (!userId || !type || !category || !title || !message) return null;

  try {
    const prefKey = CATEGORY_PREFERENCE_KEY[category];
    if (prefKey) {
      const userDoc = await User.findById(userId).select('settings.notifications').lean();
      const prefs = userDoc?.settings?.notifications;
      if (prefs && prefs[prefKey] === false) {
        return null;
      }
    }

    if (eventKey) {
      const existing = await Notification.findOne({ user: userId, eventKey }).lean();
      if (existing) return existing;
    }

    const doc = await Notification.create({
      user: userId,
      type,
      category,
      title,
      message,
      severity,
      link,
      ...(eventKey ? { eventKey } : {}),
      metadata,
    });
    return doc;
  } catch (err) {
    // Gracefully ignore duplicate key race conditions on eventKey
    if (err && err.code === 11000) {
      return null;
    }
    console.error('Notification creation error:', err.message);
    return null;
  }
}

/**
 * Evaluate active budgets for a user (optionally scoped to a category) and emit
 * 80%, 100%, and exceeded notifications without duplicating the same period event.
 */
async function evaluateBudgetsAndNotify(userId, categoryId = null, currencyHint = null) {
  try {
    const userObjectId = new mongoose.Types.ObjectId(userId);
    const filter = { user: userObjectId };
    if (categoryId) {
      filter.category = new mongoose.Types.ObjectId(categoryId);
    }

    const budgets = await Budget.find(filter).populate('category', 'name').lean();
    if (!budgets.length) return;

    const currency = await resolveUserCurrency(userId, currencyHint);

    await Promise.all(
      budgets.map(async (budget) => {
        if (!budget.category || !budget.limitAmount || budget.limitAmount <= 0) return;

        const agg = await Transaction.aggregate([
          {
            $match: {
              user: userObjectId,
              category: budget.category._id,
              type: 'expense',
              date: {
                $gte: budget.startDate,
                $lte: budget.endDate,
              },
            },
          },
          { $group: { _id: null, total: { $sum: '$amount' } } },
        ]);

        const spent = agg.length > 0 ? agg[0].total : 0;
        const pct = (spent / budget.limitAmount) * 100;
        const alertThreshold = budget.alertPercentage || 80;
        const periodKey = new Date(budget.startDate).toISOString().slice(0, 10);

        if (spent > budget.limitAmount) {
          await createNotification({
            userId,
            type: 'budget_exceeded',
            category: 'budget',
            title: `${budget.name} budget exceeded`,
            message: `Spent ${formatMoney(spent, currency)} of ${formatMoney(budget.limitAmount, currency)} (${Math.round(pct)}%).`,
            severity: 'danger',
            link: '/budgets',
            eventKey: `budget_exceeded:${budget._id}:${periodKey}`,
            metadata: { budgetId: budget._id, spent, limitAmount: budget.limitAmount, pct },
          });
        } else if (pct >= 100) {
          await createNotification({
            userId,
            type: 'budget_100',
            category: 'budget',
            title: `${budget.name} reached 100%`,
            message: `You have used your full ${formatMoney(budget.limitAmount, currency)} budget for ${budget.category.name}.`,
            severity: 'warning',
            link: '/budgets',
            eventKey: `budget_100:${budget._id}:${periodKey}`,
            metadata: { budgetId: budget._id, spent, limitAmount: budget.limitAmount, pct },
          });
        } else if (pct >= alertThreshold) {
          await createNotification({
            userId,
            type: 'budget_80',
            category: 'budget',
            title: `${budget.name} reached ${Math.round(pct)}%`,
            message: `Spent ${formatMoney(spent, currency)} of ${formatMoney(budget.limitAmount, currency)} (${alertThreshold}% alert threshold).`,
            severity: 'warning',
            link: '/budgets',
            eventKey: `budget_80:${budget._id}:${periodKey}`,
            metadata: { budgetId: budget._id, spent, limitAmount: budget.limitAmount, pct },
          });
        }
      })
    );
  } catch (err) {
    console.error('Budget notification evaluation error:', err.message);
  }
}

async function notifyTransactionEvent(userId, action, txDoc, currencyHint = null) {
  if (!txDoc) return;
  const currency = await resolveUserCurrency(userId, currencyHint);
  const formatted = formatMoney(txDoc.amount, currency);
  const txId = txDoc._id ? String(txDoc._id) : Date.now().toString();

  if (txDoc.type === 'income') {
    if (action === 'added') {
      await createNotification({
        userId,
        type: 'income_added',
        category: 'income',
        title: `New income recorded: ${txDoc.title}`,
        message: `+${formatted} added to your income records.`,
        severity: 'success',
        link: '/income',
        eventKey: `income_added:${txId}`,
        metadata: { transactionId: txDoc._id, amount: txDoc.amount },
      });
    }
    return;
  }

  // Expense notifications
  if (action === 'added') {
    await createNotification({
      userId,
      type: 'expense_added',
      category: 'expense',
      title: `New expense added: ${txDoc.title}`,
      message: `${formatted} recorded under ${txDoc.category?.name || 'Expenses'}.`,
      severity: 'info',
      link: '/expenses',
      eventKey: `expense_added:${txId}`,
      metadata: { transactionId: txDoc._id, amount: txDoc.amount },
    });
    if (txDoc.category) {
      await evaluateBudgetsAndNotify(userId, txDoc.category._id || txDoc.category, currency);
    }
  } else if (action === 'updated') {
    await createNotification({
      userId,
      type: 'expense_updated',
      category: 'expense',
      title: `Expense updated: ${txDoc.title}`,
      message: `Updated expense amount is ${formatted}.`,
      severity: 'info',
      link: '/expenses',
      metadata: { transactionId: txDoc._id, amount: txDoc.amount },
    });
    if (txDoc.category) {
      await evaluateBudgetsAndNotify(userId, txDoc.category._id || txDoc.category, currency);
    }
  } else if (action === 'deleted') {
    await createNotification({
      userId,
      type: 'expense_deleted',
      category: 'expense',
      title: `Expense deleted: ${txDoc.title}`,
      message: `Removed expense of ${formatted}.`,
      severity: 'warning',
      link: '/transactions',
      eventKey: `expense_deleted:${txId}`,
      metadata: { transactionId: txDoc._id, amount: txDoc.amount },
    });
  }
}

async function notifyGoalEvent(userId, action, goalDoc, currencyHint = null) {
  if (!goalDoc) return;
  const currency = await resolveUserCurrency(userId, currencyHint);
  const pct = goalDoc.targetAmount > 0
    ? Math.min(Math.round((goalDoc.currentAmount / goalDoc.targetAmount) * 100), 100)
    : 0;

  if (action === 'created') {
    await createNotification({
      userId,
      type: 'goal_created',
      category: 'goal',
      title: `New savings goal: ${goalDoc.name}`,
      message: `Target set to ${formatMoney(goalDoc.targetAmount, currency)}.`,
      severity: 'info',
      link: '/goals',
      eventKey: `goal_created:${goalDoc._id}`,
      metadata: { goalId: goalDoc._id, targetAmount: goalDoc.targetAmount },
    });
  }

  if (goalDoc.targetAmount > 0 && goalDoc.currentAmount >= goalDoc.targetAmount) {
    await createNotification({
      userId,
      type: 'goal_completed',
      category: 'goal',
      title: `Savings goal completed: ${goalDoc.name}`,
      message: `Congratulations! You reached ${formatMoney(goalDoc.targetAmount, currency)} (100%).`,
      severity: 'success',
      link: '/goals',
      eventKey: `goal_completed:${goalDoc._id}`,
      metadata: { goalId: goalDoc._id, currentAmount: goalDoc.currentAmount, targetAmount: goalDoc.targetAmount },
    });
  } else if (action === 'progress') {
    await createNotification({
      userId,
      type: 'goal_progress',
      category: 'goal',
      title: `Goal progress updated: ${goalDoc.name}`,
      message: `Saved ${formatMoney(goalDoc.currentAmount, currency)} of ${formatMoney(goalDoc.targetAmount, currency)} (${pct}%).`,
      severity: 'success',
      link: '/goals',
      metadata: { goalId: goalDoc._id, currentAmount: goalDoc.currentAmount, pct },
    });
  }
}

async function notifyAccountEvent(userId, type, title, message, severity = 'info', link = '/profile', eventKey = undefined) {
  return createNotification({
    userId,
    type,
    category: 'account',
    title,
    message,
    severity,
    link,
    eventKey,
  });
}

async function getUserNotifications(userId, { category = 'all', status = 'all', limit = 50, page = 1 } = {}) {
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const query = { user: userObjectId };

  if (category && category !== 'all') {
    query.category = category;
  }
  if (status === 'unread') {
    query.isRead = false;
  } else if (status === 'read') {
    query.isRead = true;
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
  const skip = (pageNum - 1) * limitNum;

  const [notifications, total, unreadCount, catAgg] = await Promise.all([
    Notification.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
    Notification.countDocuments(query),
    Notification.countDocuments({ user: userObjectId, isRead: false }),
    Notification.aggregate([
      { $match: { user: userObjectId } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]),
  ]);

  const categoryCounts = { all: 0, expense: 0, budget: 0, goal: 0, income: 0, account: 0 };
  catAgg.forEach((row) => {
    if (row._id in categoryCounts) {
      categoryCounts[row._id] = row.count;
    }
    categoryCounts.all += row.count;
  });

  return {
    notifications,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum) || 1,
    unreadCount,
    categoryCounts,
  };
}

module.exports = {
  createNotification,
  evaluateBudgetsAndNotify,
  notifyTransactionEvent,
  notifyGoalEvent,
  notifyAccountEvent,
  getUserNotifications,
};
