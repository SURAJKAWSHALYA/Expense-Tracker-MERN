/**
 * Centralized source of truth for CoinKeeper LK subscription plans,
 * configurable LKR pricing, feature entitlements, legal versions, and PayHere defaults.
 */

const numFromEnv = (key, fallback) => {
  const parsed = Number(process.env[key]);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
};

const CURRENCY = 'LKR';
const SUPPORT_EMAIL = (process.env.SUPPORT_EMAIL || 'surajkaushalya2004@gmail.com').trim();
const LEGAL_TERMS_VERSION = (process.env.LEGAL_TERMS_VERSION || '2026-12-19').trim();
const LEGAL_PRIVACY_VERSION = (process.env.LEGAL_PRIVACY_VERSION || '2026-12-19').trim();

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
      exportFormats: ['CSV'],
    },
    entitlements: {
      basicTransactions: true,
      basicDashboard: true,
      overviewAnalytics: true,
      csvExport: true,
      advancedReports: false,
      budgetPerformanceReports: false,
      unlimitedBudgetsGoals: false,
      printableReports: false,
      jsonArchiveExport: false,
      prioritySupport: false,
    },
    features: [
      'Income & Expense full CRUD tracking',
      'Basic dashboard & transaction management',
      'Category management & spending totals',
      'Monthly & yearly category budgets (up to 15)',
      'Savings goals progress tracking (up to 5)',
      'Overview analytics & CSV transaction export',
    ],
    limitations: [
      'Capped at 15 budgets and 5 savings goals',
      'Overview analytics only (Pro unlocks all 7 reports & forecasts)',
      'Full JSON archive backup reserved for Premium',
    ],
    ctaLabel: 'Get Started Free',
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'Expanded limits & full financial reporting for active planners.',
    highlighted: true,
    badge: 'Configurable Pro Tier',
    trialDays: numFromEnv('PLAN_PRO_TRIAL_DAYS', 0),
    pricing: {
      currency: CURRENCY,
      monthly: numFromEnv('PLAN_PRO_MONTHLY_LKR', 990),
      yearly: numFromEnv('PLAN_PRO_YEARLY_LKR', 9900),
    },
    limits: {
      maxBudgets: null,
      maxGoals: null,
      exportFormats: ['CSV', 'Printable Reports'],
    },
    entitlements: {
      basicTransactions: true,
      basicDashboard: true,
      overviewAnalytics: true,
      csvExport: true,
      advancedReports: true,
      budgetPerformanceReports: true,
      unlimitedBudgetsGoals: true,
      printableReports: true,
      jsonArchiveExport: false,
      prioritySupport: true,
    },
    features: [
      'Everything in Free',
      'Unlimited monthly, yearly & custom-period budgets',
      'Unlimited savings goals',
      'All 7 Analytics & Budget Performance reports',
      'Statistical cash-flow insights & spending trend forecasts',
      'Printable financial reports & extended CSV exports',
    ],
    limitations: [
      'Full account JSON archive backup included in Premium',
    ],
    ctaLabel: 'Upgrade to Pro',
  },
  {
    id: 'premium',
    name: 'Premium',
    tagline: 'Full financial suite with full archive exports & priority support.',
    highlighted: false,
    badge: 'Full Suite',
    trialDays: numFromEnv('PLAN_PREMIUM_TRIAL_DAYS', 0),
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
      basicTransactions: true,
      basicDashboard: true,
      overviewAnalytics: true,
      csvExport: true,
      advancedReports: true,
      budgetPerformanceReports: true,
      unlimitedBudgetsGoals: true,
      printableReports: true,
      jsonArchiveExport: true,
      prioritySupport: true,
    },
    features: [
      'Everything in Pro',
      'Full personal financial data JSON archive exports',
      `Priority email support (${SUPPORT_EMAIL})`,
      'Unlimited multi-year analytics history & reports',
      'Flexible monthly or annual PayHere LKR billing',
    ],
    limitations: [],
    ctaLabel: 'Upgrade to Premium',
  },
];

function getPlanById(planId) {
  return PLANS.find((p) => p.id === String(planId || '').toLowerCase()) || null;
}

module.exports = {
  CURRENCY,
  SUPPORT_EMAIL,
  LEGAL_TERMS_VERSION,
  LEGAL_PRIVACY_VERSION,
  PLANS,
  getPlanById,
};
