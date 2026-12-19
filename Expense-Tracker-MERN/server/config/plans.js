/**
 * Centralized source of truth for CoinKeeper LK subscription plans,
 * configurable LKR pricing, feature entitlements, and PayHere defaults.
 */

const numFromEnv = (key, fallback) => {
  const parsed = Number(process.env[key]);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
};

const CURRENCY = 'LKR';

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    tagline: 'Essential personal expense & income tracking in LKR.',
    highlighted: false,
    badge: null,
    trialDays: 0,
    pricing: {
      currency: CURRENCY,
      monthly: 0,
      yearly: 0,
    },
    limits: {
      maxBudgets: 15,
      maxGoals: 5,
      exportFormats: ['CSV', 'JSON'],
    },
    entitlements: {
      analyticsReports: true,
      budgetAlerts: true,
      dataExport: true,
      prioritySupport: false,
    },
    features: [
      'Income & Expense full CRUD tracking',
      'Category management & spending totals',
      'Monthly & yearly category budgets (up to 15)',
      'Savings goals progress tracking (up to 5)',
      'Financial analytics charts & CSV exports',
      'Real-time in-app notifications',
    ],
    ctaLabel: 'Get Started Free',
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'Expanded limits & full reporting for active planners.',
    highlighted: true,
    badge: 'Configurable Pro Tier',
    trialDays: 0,
    pricing: {
      currency: CURRENCY,
      monthly: numFromEnv('PLAN_PRO_MONTHLY_LKR', 990),
      yearly: numFromEnv('PLAN_PRO_YEARLY_LKR', 9900),
    },
    limits: {
      maxBudgets: null, // Unlimited
      maxGoals: null,
      exportFormats: ['CSV', 'JSON', 'Printable Reports'],
    },
    entitlements: {
      analyticsReports: true,
      budgetAlerts: true,
      dataExport: true,
      prioritySupport: true,
    },
    features: [
      'Everything in Free',
      'Unlimited monthly, yearly & custom budgets',
      'Unlimited savings goals',
      'All 7 Analytics & Budget Performance reports',
      'Statistical cash-flow insights & forecasts',
      'PayHere recurring or one-time LKR billing',
    ],
    ctaLabel: 'Upgrade to Pro',
  },
  {
    id: 'premium',
    name: 'Premium',
    tagline: 'Full financial suite with priority support & archives.',
    highlighted: false,
    badge: 'Full Suite',
    trialDays: 0,
    pricing: {
      currency: CURRENCY,
      monthly: numFromEnv('PLAN_PREMIUM_MONTHLY_LKR', 2490),
      yearly: numFromEnv('PLAN_PREMIUM_YEARLY_LKR', 24900),
    },
    limits: {
      maxBudgets: null,
      maxGoals: null,
      exportFormats: ['CSV', 'JSON', 'Printable Reports'],
    },
    entitlements: {
      analyticsReports: true,
      budgetAlerts: true,
      dataExport: true,
      prioritySupport: true,
    },
    features: [
      'Everything in Pro',
      'Priority support channel via Contact & Help Center',
      'Full personal financial data JSON backups',
      'Unlimited historical reporting across years',
      'Flexible monthly or annual PayHere billing',
    ],
    ctaLabel: 'Upgrade to Premium',
  },
];

function getPlanById(planId) {
  return PLANS.find((p) => p.id === String(planId || '').toLowerCase()) || null;
}

module.exports = {
  CURRENCY,
  PLANS,
  getPlanById,
};
