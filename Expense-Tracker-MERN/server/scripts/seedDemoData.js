const crypto = require('crypto');
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const moment = require('moment');

// Load server/.env reliably regardless of current working directory
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const User = require('../models/User');
const Category = require('../models/Category');
const Budget = require('../models/Budget');
const Goal = require('../models/Goal');
const Transaction = require('../models/Transaction');
const Notification = require('../models/Notification');

const DEMO_EMAIL = 'demo@coinkeeper.lk';
const DEMO_NAME = 'Dilshan Demo';

/**
 * Derive a deterministic 24-hex ObjectId from a logical key so repeated runs
 * generate identical identifiers without duplicating documents.
 */
function deterministicObjectId(key) {
  const hex = crypto
    .createHash('sha256')
    .update(`coinkeeper-lk-demo:${key}`)
    .digest('hex')
    .slice(0, 24);
  return new mongoose.Types.ObjectId(hex);
}

/**
 * Deterministic pseudo-random helper in [0, 1) keyed by integer index so runs
 * produce realistic varied dates and amounts reproducibly.
 */
function seededUnit(seed) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function seededInt(seed, min, max) {
  return Math.floor(seededUnit(seed) * (max - min + 1)) + min;
}

const CATEGORIES_SPEC = [
  // 5 Income Categories
  { key: 'salary', name: 'Salary', icon: 'Briefcase', color: '#16a34a' },
  { key: 'freelance', name: 'Freelance Income', icon: 'Laptop', color: '#6d4aff' },
  { key: 'business', name: 'Business Income', icon: 'TrendingUp', color: '#0ea5e9' },
  { key: 'bonus', name: 'Bonus', icon: 'Award', color: '#facc15' },
  { key: 'other_income', name: 'Other Income', icon: 'Coins', color: '#10b981' },

  // 25 Sri Lankan Expense Categories
  // Food & Dining (4)
  { key: 'restaurant', name: 'Restaurant', icon: 'Utensils', color: '#f97316' },
  { key: 'groceries', name: 'Groceries', icon: 'ShoppingBag', color: '#84cc16' },
  { key: 'coffee', name: 'Coffee', icon: 'Coffee', color: '#a16207' },
  { key: 'fast_food', name: 'Fast Food', icon: 'Pizza', color: '#ef4444' },

  // Transportation (5)
  { key: 'fuel', name: 'Fuel', icon: 'Fuel', color: '#3b82f6' },
  { key: 'bus', name: 'Bus', icon: 'Bus', color: '#06b6d4' },
  { key: 'train', name: 'Train', icon: 'Train', color: '#0284c7' },
  { key: 'taxi', name: 'Taxi', icon: 'Car', color: '#6366f1' },
  { key: 'vehicle_maint', name: 'Vehicle Maintenance', icon: 'Wrench', color: '#64748b' },

  // Utilities (4)
  { key: 'electricity', name: 'Electricity', icon: 'Zap', color: '#eab308' },
  { key: 'water', name: 'Water', icon: 'Droplets', color: '#38bdf8' },
  { key: 'internet', name: 'Internet', icon: 'Wifi', color: '#8b5cf6' },
  { key: 'mobile_bills', name: 'Mobile Bills', icon: 'Smartphone', color: '#2563eb' },

  // Lifestyle (4)
  { key: 'shopping', name: 'Shopping', icon: 'ShoppingCart', color: '#ec4899' },
  { key: 'entertainment', name: 'Entertainment', icon: 'Film', color: '#d946ef' },
  { key: 'clothing', name: 'Clothing', icon: 'Shirt', color: '#f43f5e' },
  { key: 'personal_care', name: 'Personal Care', icon: 'Sparkles', color: '#a855f7' },

  // Education (3)
  { key: 'course_fees', name: 'Course Fees', icon: 'GraduationCap', color: '#7c3aed' },
  { key: 'books', name: 'Books', icon: 'BookOpen', color: '#1d4ed8' },
  { key: 'software_subs', name: 'Software Subscriptions', icon: 'Code', color: '#4f46e5' },

  // Health (2)
  { key: 'pharmacy', name: 'Pharmacy', icon: 'Pill', color: '#14b8a6' },
  { key: 'medical', name: 'Medical Expenses', icon: 'Heart', color: '#dc2626' },

  // Other (3)
  { key: 'gifts', name: 'Gifts', icon: 'Gift', color: '#fb7185' },
  { key: 'travel', name: 'Travel', icon: 'Plane', color: '#0d9488' },
  { key: 'household', name: 'Household Expenses', icon: 'Home', color: '#f59e0b' },
];

function validateEnvironment() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SAFETY ABORT: Demo data seeding is strictly forbidden when NODE_ENV=production.');
  }
  if (!process.env.MONGO_URI) {
    throw new Error('Missing MONGO_URI in environment configuration (server/.env).');
  }
}

async function cleanDemoData() {
  const demoUser = await User.findOne({ email: DEMO_EMAIL });
  if (!demoUser) {
    console.log(`No demo user found for ${DEMO_EMAIL}. Nothing to remove.`);
    return;
  }

  // Strict guard ensuring normal/production accounts are never deleted
  if (demoUser.email !== DEMO_EMAIL || !demoUser.isDemo || demoUser.accountType !== 'demo') {
    throw new Error(
      `SAFETY ABORT: Account ${demoUser.email} is not explicitly marked as a DEMO account (isDemo=true, accountType='demo'). Refusing to delete records.`
    );
  }

  const [txRes, budgetRes, goalRes, catRes, notifRes, userRes] = await Promise.all([
    Transaction.deleteMany({ user: demoUser._id }),
    Budget.deleteMany({ user: demoUser._id }),
    Goal.deleteMany({ user: demoUser._id }),
    Category.deleteMany({ user: demoUser._id }),
    Notification.deleteMany({ user: demoUser._id }),
    User.deleteOne({ _id: demoUser._id, email: DEMO_EMAIL, isDemo: true, accountType: 'demo' }),
  ]);

  console.log('\n--- Demo Cleanup Summary ---');
  console.log(`Demo User Removed   : ${userRes.deletedCount}`);
  console.log(`Transactions Removed: ${txRes.deletedCount}`);
  console.log(`Budgets Removed     : ${budgetRes.deletedCount}`);
  console.log(`Goals Removed       : ${goalRes.deletedCount}`);
  console.log(`Categories Removed  : ${catRes.deletedCount}`);
  console.log(`Notifications Removed: ${notifRes.deletedCount}`);
  console.log('Non-demo user accounts and records were not touched.\n');
}

function buildDateInMonth(monthsAgo, targetDay, hour = 10, now = new Date()) {
  const m = moment(now).subtract(monthsAgo, 'months');
  const daysInMonth = m.daysInMonth();
  const clampedDay = Math.min(Math.max(1, targetDay), daysInMonth);
  const candidate = m.date(clampedDay).hour(hour).minute((targetDay * 11) % 55).second(0).millisecond(0).toDate();

  // For current month historical entries, keep within <= now unless explicitly scheduled in future
  if (monthsAgo === 0 && candidate > now) {
    return moment(now).subtract(Math.max(0, (clampedDay % 6)), 'days').hour(Math.min(hour, now.getHours())).minute(15).toDate();
  }
  return candidate;
}

function buildTransactions(userId, catMap, now) {
  const transactions = [];
  let seq = 1;

  const pushTx = (tag, payload) => {
    const _id = deterministicObjectId(`tx:${tag}:${seq}`);
    seq += 1;
    transactions.push({
      _id,
      user: userId,
      status: payload.status || 'completed',
      isRecurring: Boolean(payload.isRecurring),
      paymentMethod: payload.paymentMethod || 'Card',
      ...payload,
    });
  };

  // =========================================================================
  // 1. ~102 INCOME TRANSACTIONS (Previous 12 months + Current month = 13 months)
  // =========================================================================
  for (let m = 12; m >= 0; m -= 1) {
    const mLabel = moment(now).subtract(m, 'months').format('MMM YYYY');
    const salaryBase = 85000 + Math.floor((12 - m) / 4) * 2500 + seededInt(m * 13 + 1, 0, 1800);

    // 1. Primary Salary (13 records)
    pushTx(`inc-salary-${m}`, {
      title: `Monthly Salary - ${mLabel}`,
      category: catMap.salary,
      type: 'income',
      amount: salaryBase,
      date: buildDateInMonth(m, 2, 9, now),
      paymentMethod: 'Bank Transfer',
      description: 'Monthly net salary deposit (Demo LKR Record)',
      isRecurring: true,
    });

    // 2. Freelance Income (2-3 records/month -> 33 records)
    const freelanceCount = m % 2 === 0 ? 3 : 2;
    for (let f = 0; f < freelanceCount; f += 1) {
      pushTx(`inc-freelance-${m}-${f}`, {
        title: f === 0 ? 'UI/UX Freelance Retainer' : f === 1 ? 'Full-Stack Web Milestone' : 'Code Review Consulting',
        category: catMap.freelance,
        type: 'income',
        amount: seededInt(m * 31 + f * 7 + 5, 12500, 26500),
        date: buildDateInMonth(m, 6 + f * 7, 14 + f, now),
        paymentMethod: 'Bank Transfer',
        description: 'Fictional freelance project payout (Demo)',
      });
    }

    // 3. Business Income (2 records/month + extra recent -> 28 records)
    const bizCount = m <= 1 ? 3 : 2;
    for (let b = 0; b < bizCount; b += 1) {
      pushTx(`inc-business-${m}-${b}`, {
        title: b % 2 === 0 ? 'E-Commerce Store Payout' : 'Digital Template Sales',
        category: catMap.business,
        type: 'income',
        amount: seededInt(m * 19 + b * 11 + 9, 18500, 36000),
        date: buildDateInMonth(m, 9 + b * 8, 16, now),
        paymentMethod: 'Bank Transfer',
        description: 'Demo business settlement in LKR',
      });
    }

    // 4. Bonus (1 record/month -> 13 records)
    pushTx(`inc-bonus-${m}`, {
      title: m === 0 ? 'Year-End Performance Bonus' : 'Project Delivery Bonus',
      category: catMap.bonus,
      type: 'income',
      amount: seededInt(m * 23 + 3, 10000, 22500),
      date: buildDateInMonth(m, 20, 11, now),
      paymentMethod: 'Bank Transfer',
      description: 'Performance & sprint incentive (Demo)',
    });

    // 5. Other Income (1-2/month -> 17 records; ensures recent 7d income too)
    const otherCount = m <= 3 ? 2 : 1;
    for (let o = 0; o < otherCount; o += 1) {
      const recentDate = m === 0 && o === 0
        ? moment(now).subtract(2, 'days').hour(15).minute(20).toDate()
        : buildDateInMonth(m, 14 + o * 10, 13, now);
      pushTx(`inc-other-${m}-${o}`, {
        title: o === 0 ? 'Savings Interest & Cashback' : 'Equipment Reimbursement',
        category: catMap.other_income,
        type: 'income',
        amount: seededInt(m * 17 + o * 5 + 2, 3800, 12500),
        date: recentDate,
        paymentMethod: 'Card',
        description: 'Bank interest & reward credit (Demo)',
      });
    }
  }

  // Ensure an income entry sits strictly within last 7 days as well
  pushTx('inc-recent-7d', {
    title: 'Client Sprint Deposit',
    category: catMap.freelance,
    type: 'income',
    amount: 17500,
    date: moment(now).subtract(1, 'days').hour(11).minute(10).toDate(),
    paymentMethod: 'Bank Transfer',
    description: 'Recent milestone payout for 7-day filter verification (Demo)',
  });

  // =========================================================================
  // 2. CURRENT-MONTH CALIBRATED EXPENSES FOR 12 BUDGETS + SUBSCRIPTIONS + BILLS
  // Every entry below sits cleanly inside [monthStart .. monthEnd] and yields exact budget states:
  // Normal (<50%), ~50% utilized, Warning (~80-85%), 100% utilized, and Exceeded (>100%).
  // =========================================================================
  const monthStart = moment(now).startOf('month');
  const monthEnd = moment(now).endOf('month');
  const daysElapsed = Math.max(1, now.getDate());
  const curDay = (preferred) => {
    const d = Math.min(Math.max(1, preferred), daysElapsed);
    return moment(now).date(d).hour(10 + (preferred % 9)).minute(20).second(0).millisecond(0).toDate();
  };
  const futureInMonthOrNext = (offsetDays) => {
    const candidate = moment(now).add(offsetDays, 'days').hour(10).minute(0).second(0);
    return candidate.isAfter(monthEnd) ? moment(monthEnd).hour(17).minute(0).toDate() : candidate.toDate();
  };

  // Current month calibrated entries for the 12 budgeted categories:
  const currentMonthBudgetEntries = [
    // 1. Groceries: limit 25,000 -> total 20,750 (83% Warning)
    { cat: 'groceries', title: 'Cargills Food City Weekly Shop', amount: 8500, date: curDay(2), method: 'Card' },
    { cat: 'groceries', title: 'Keells Super Fresh Produce', amount: 6850, date: curDay(Math.max(1, daysElapsed - 4)), method: 'Card' },
    { cat: 'groceries', title: 'Arpico Organic & Pantry', amount: 5400, date: curDay(daysElapsed), method: 'Card' },

    // 2. Fuel: limit 15,000 -> total 12,800 (85% Warning)
    { cat: 'fuel', title: 'Ceypetco Octane 95 Refill', amount: 5000, date: curDay(3), method: 'Card' },
    { cat: 'fuel', title: 'Lanka IOC Full Tank', amount: 4600, date: curDay(Math.max(1, daysElapsed - 5)), method: 'Card' },
    { cat: 'fuel', title: 'Highway Commute Fuel Top-up', amount: 3200, date: curDay(Math.max(1, daysElapsed - 1)), method: 'Cash' },

    // 3. Electricity: limit 12,000 -> total 6,000 (50% utilized - Safe; includes PAID & UPCOMING DEMO BILL)
    { cat: 'electricity', title: 'CEB Monthly Electricity Bill', amount: 4200, date: curDay(4), method: 'Bank Transfer', status: 'completed', desc: '[DEMO BILL - PAID] Ceylon Electricity Board monthly bill' },
    { cat: 'electricity', title: 'CEB Meter Surcharge Bill', amount: 1800, date: futureInMonthOrNext(3), method: 'Bank Transfer', status: 'pending', desc: '[DEMO BILL - UPCOMING] Upcoming electricity bill settlement' },

    // 4. Shopping: limit 10,000 -> total 12,400 (124% Exceeded!)
    { cat: 'shopping', title: 'One Galle Face Tech Accessories', amount: 6000, date: curDay(5), method: 'Card' },
    { cat: 'shopping', title: 'Odel Home & Lifestyle Haul', amount: 6400, date: curDay(Math.max(1, daysElapsed - 2)), method: 'Card' },

    // 5. Entertainment: limit 5,000 -> total 5,000 (100% utilized - Exceeded threshold!)
    { cat: 'entertainment', title: 'Netflix Standard Plan', amount: 2950, date: curDay(5), method: 'Card', isRecurring: true, desc: '[DEMO SUBSCRIPTION] Fictional Netflix streaming service' },
    { cat: 'entertainment', title: 'Spotify Premium Duo', amount: 1350, date: curDay(8), method: 'Card', isRecurring: true, desc: '[DEMO SUBSCRIPTION] Fictional Spotify music subscription' },
    { cat: 'entertainment', title: 'Scope Cinemas Weekend Ticket', amount: 700, date: curDay(daysElapsed), method: 'Card' },

    // 6. Restaurant: limit 12,000 -> total 9,800 (82% Warning)
    { cat: 'restaurant', title: 'Ministry of Crab Team Lunch', amount: 4500, date: curDay(4), method: 'Card' },
    { cat: 'restaurant', title: 'Paradise Road Family Dinner', amount: 2800, date: curDay(Math.max(1, daysElapsed - 6)), method: 'Card' },
    { cat: 'restaurant', title: 'Galle Face Dinner Outing', amount: 2500, date: curDay(Math.max(1, daysElapsed - 1)), method: 'Card' },

    // 7. Internet: limit 6,000 -> total 3,500 (58% Safe; Recurring Subscription + Paid Bill)
    { cat: 'internet', title: 'SLT Fibre Internet Package', amount: 3500, date: curDay(6), method: 'Bank Transfer', isRecurring: true, status: 'completed', desc: '[DEMO SUBSCRIPTION / BILL - PAID] Fictional home broadband package' },

    // 8. Mobile Bills: limit 5,000 -> total 1,950 (39% Normal; Recurring Subscription + Upcoming Bill)
    { cat: 'mobile_bills', title: 'Dialog Mobile Package', amount: 1950, date: curDay(7), method: 'Card', isRecurring: true, status: 'pending', desc: '[DEMO SUBSCRIPTION / BILL - UPCOMING] Fictional mobile monthly package' },

    // 9. Coffee: limit 4,500 -> total 1,650 (37% Normal)
    { cat: 'coffee', title: 'Barista Latte & Muffin', amount: 950, date: curDay(3), method: 'Cash' },
    { cat: 'coffee', title: 'Java Lounge Iced Coffee', amount: 700, date: curDay(daysElapsed), method: 'Card' },

    // 10. Taxi: limit 6,000 -> total 6,900 (115% Exceeded!)
    { cat: 'taxi', title: 'PickMe Airport Transfer', amount: 3600, date: curDay(6), method: 'Card' },
    { cat: 'taxi', title: 'Uber City Rides Week', amount: 1900, date: curDay(Math.max(1, daysElapsed - 3)), method: 'Card' },
    { cat: 'taxi', title: 'PickMe Late Evening Ride', amount: 1400, date: curDay(daysElapsed), method: 'Cash' },

    // 11. Clothing: limit 8,000 -> total 4,000 (50% utilized - Safe)
    { cat: 'clothing', title: 'Cotton Collection Work Shirts', amount: 4000, date: curDay(Math.max(1, daysElapsed - 5)), method: 'Card' },

    // 12. Personal Care: limit 7,500 -> total 3,200 (43% Normal; Subscription #8)
    { cat: 'personal_care', title: 'Wellness & Gym Monthly Service', amount: 3200, date: curDay(4), method: 'Card', isRecurring: true, desc: '[DEMO SUBSCRIPTION] Fictional other monthly wellness service' },
  ];

  currentMonthBudgetEntries.forEach((e, idx) => {
    pushTx(`cur-budget-${idx}`, {
      title: e.title,
      category: catMap[e.cat],
      type: 'expense',
      amount: e.amount,
      date: e.date,
      paymentMethod: e.method,
      status: e.status || 'completed',
      isRecurring: Boolean(e.isRecurring),
      description: e.desc || 'Demo current-month LKR expense',
    });
  });

  // Remaining current-month Subscriptions (#3, #6, #7) + Additional Bills (Water, Rent, Insurance, Other) + Unusually High Outliers
  const currentMonthOtherEntries = [
    // Remaining 3 recurring subscriptions in current month (total 8 distinct services in 30d window!)
    { cat: 'software_subs', title: 'Google One 2TB Plan', amount: 3100, date: curDay(2), method: 'Card', isRecurring: true, desc: '[DEMO SUBSCRIPTION] Fictional Google One storage subscription' },
    { cat: 'software_subs', title: 'Dropbox Cloud Storage', amount: 2600, date: curDay(5), method: 'Card', isRecurring: true, desc: '[DEMO SUBSCRIPTION] Fictional Cloud Storage backup service' },
    { cat: 'software_subs', title: 'JetBrains & Copilot Software Sub', amount: 4800, date: curDay(8), method: 'Card', isRecurring: true, desc: '[DEMO SUBSCRIPTION] Fictional Software Subscription' },

    // Bills spanning Paid, Overdue, Upcoming (completing 12 bill records with earlier electricity/internet/mobile + historical/current items)
    { cat: 'water', title: 'NWSDB Water Supply Bill', amount: 1650, date: moment(now).subtract(Math.min(daysElapsed - 1, 9), 'days').toDate(), method: 'Bank Transfer', status: 'pending', desc: '[DEMO BILL - OVERDUE] National Water Supply overdue demo payment' },
    { cat: 'household', title: 'Colombo Apartment Monthly Rent', amount: 28000, date: curDay(1), method: 'Bank Transfer', status: 'completed', desc: '[DEMO BILL - PAID] Monthly apartment rent payment' },
    { cat: 'household', title: 'Apartment Maintenance & Security Fee', amount: 3400, date: futureInMonthOrNext(4), method: 'Bank Transfer', status: 'pending', desc: '[DEMO BILL - UPCOMING] Other upcoming monthly housing payment' },
    { cat: 'medical', title: 'Annual Health Insurance Installment', amount: 6800, date: futureInMonthOrNext(5), method: 'Bank Transfer', status: 'pending', desc: '[DEMO BILL - UPCOMING] Insurance premium due soon' },
    { cat: 'vehicle_maint', title: 'Full Motor Insurance Renewal Bill', amount: 9500, date: moment(now).subtract(Math.min(daysElapsed - 1, 6), 'days').toDate(), method: 'Card', status: 'pending', desc: '[DEMO BILL - OVERDUE] Overdue demo vehicle insurance payment' },
    { cat: 'internet', title: 'Backup LTE Router Top-up Bill', amount: 1450, date: moment(now).subtract(32, 'days').toDate(), method: 'Card', status: 'completed', desc: '[DEMO BILL - PAID] Previous month secondary internet bill' },
    { cat: 'water', title: 'Previous Month Water Bill', amount: 1520, date: moment(now).subtract(34, 'days').toDate(), method: 'Bank Transfer', status: 'completed', desc: '[DEMO BILL - PAID] Settled water utility bill' },
    { cat: 'electricity', title: 'Previous Month CEB Electricity Bill', amount: 4350, date: moment(now).subtract(35, 'days').toDate(), method: 'Bank Transfer', status: 'completed', desc: '[DEMO BILL - PAID] Settled electricity utility bill' },
    { cat: 'mobile_bills', title: 'Previous Month Mobitel Data Plan', amount: 1850, date: moment(now).subtract(36, 'days').toDate(), method: 'Card', status: 'completed', desc: '[DEMO BILL - PAID] Settled mobile utility bill' },

    // Unusually high transactions for AI / Analytics outlier detection
    { cat: 'vehicle_maint', title: 'Vehicle Tire & Brake Overhaul', amount: 34500, date: moment(now).subtract(4, 'days').hour(14).toDate(), method: 'Card', desc: 'Major vehicle safety service (LKR outlier for analytics testing)' },
    { cat: 'course_fees', title: 'Cloud Architecture Certification Fee', amount: 29500, date: moment(now).subtract(11, 'days').hour(10).toDate(), method: 'Card', desc: 'Annual professional upskilling tuition' },
    { cat: 'medical', title: 'Specialist Medical & Lab Screening', amount: 26800, date: moment(now).subtract(9, 'days').hour(11).toDate(), method: 'Card', desc: 'Annual comprehensive health checkup' },

    // Recent Food & Transport lift in current 30-day window so cur30 > prev30 noticeably for AI insights
    { cat: 'fast_food', title: 'Burger King Delivery Dinner', amount: 2450, date: moment(now).subtract(2, 'days').hour(20).toDate(), method: 'Card' },
    { cat: 'fast_food', title: 'Pizza Hut Weekend Combo', amount: 3800, date: moment(now).subtract(12, 'days').hour(19).toDate(), method: 'Card' },
    { cat: 'bus', title: 'Southern Expressway Bus Pass', amount: 1450, date: moment(now).subtract(5, 'days').hour(8).toDate(), method: 'Cash' },
    { cat: 'train', title: 'Intercity Express Rail Ticket', amount: 1800, date: moment(now).subtract(13, 'days').hour(7).toDate(), method: 'Cash' },
  ];

  currentMonthOtherEntries.forEach((e, idx) => {
    // Skip any date check before month start only when intended; those -32..-36d are historical prior month
    pushTx(`cur-extra-${idx}`, {
      title: e.title,
      category: catMap[e.cat],
      type: 'expense',
      amount: e.amount,
      date: e.date,
      paymentMethod: e.method,
      status: e.status || 'completed',
      isRecurring: Boolean(e.isRecurring),
      description: e.desc || 'Demo LKR expense transaction',
    });
  });

  // Unbudgeted cur30 Food & Dining boost (keeps Groceries budget strictly at 83% while ensuring cur30 > prev30 for Food AI insight)
  pushTx('cur30-food-boost', {
    title: 'Colombo Family Takeaway Feast',
    category: catMap.fast_food,
    type: 'expense',
    amount: 6400,
    date: moment(now).subtract(15, 'days').hour(17).toDate(),
    paymentMethod: 'Card',
    description: 'Group takeaway order within 30-day analytics window (Demo)',
  });

  // =========================================================================
  // 3. HISTORICAL 12 MONTHS OF REALISTIC EXPENSES (~205 records across m=12..1)
  // Carefully keep prev30 (days -60..-31) Food & Transport totals LOWER than cur30
  // so Analytics detects genuine Food & Transportation spending increases.
  // =========================================================================
  const recurringMonthlyTemplates = [
    { cat: 'entertainment', title: 'Netflix Standard Plan', amount: 2950, day: 5, desc: '[DEMO SUBSCRIPTION] Fictional Netflix streaming service' },
    { cat: 'entertainment', title: 'Spotify Premium Duo', amount: 1350, day: 8, desc: '[DEMO SUBSCRIPTION] Fictional Spotify music subscription' },
    { cat: 'software_subs', title: 'Google One 2TB Plan', amount: 3100, day: 2, desc: '[DEMO SUBSCRIPTION] Fictional Google One storage subscription' },
    { cat: 'internet', title: 'SLT Fibre Internet Package', amount: 3500, day: 6, desc: '[DEMO SUBSCRIPTION] Fictional home broadband package' },
    { cat: 'mobile_bills', title: 'Dialog Mobile Package', amount: 1950, day: 7, desc: '[DEMO SUBSCRIPTION] Fictional mobile monthly package' },
    { cat: 'software_subs', title: 'Dropbox Cloud Storage', amount: 2600, day: 11, desc: '[DEMO SUBSCRIPTION] Fictional Cloud Storage backup service' },
    { cat: 'software_subs', title: 'JetBrains & Copilot Software Sub', amount: 4800, day: 14, desc: '[DEMO SUBSCRIPTION] Fictional Software Subscription' },
    { cat: 'personal_care', title: 'Wellness & Gym Monthly Service', amount: 3200, day: 4, desc: '[DEMO SUBSCRIPTION] Fictional monthly wellness service' },
  ];

  const histPools = [
    { cat: 'groceries', titles: ['Cargills Food City', 'Keells Super Groceries', 'Laugfs Supermarket'], min: 4500, max: 6200 },
    { cat: 'restaurant', titles: ['Family Restaurant Dinner', 'Lunch at Galle Face', 'Savoury Rice & Curry Spot'], min: 1400, max: 2300 },
    { cat: 'coffee', titles: ['Barista Espresso', 'Tea Avenue Meet'], min: 650, max: 1100 },
    { cat: 'fast_food', titles: ['KFC Value Meal', 'Domino Pizza Order'], min: 1500, max: 2200 },
    { cat: 'fuel', titles: ['Ceypetco Petrol Fill', 'Lanka IOC Fuel Stop'], min: 3200, max: 4800 },
    { cat: 'bus', titles: ['Expressway Bus Fare', 'Daily Commute Bus'], min: 450, max: 950 },
    { cat: 'train', titles: ['Colombo Fort Rail Pass', 'Intercity Train Ticket'], min: 600, max: 1300 },
    { cat: 'taxi', titles: ['PickMe Office Ride', 'Uber Evening Cab'], min: 950, max: 2100 },
    { cat: 'electricity', titles: ['CEB Electricity Settlement'], min: 3800, max: 4900 },
    { cat: 'water', titles: ['NWSDB Water Settlement'], min: 1200, max: 1850 },
    { cat: 'shopping', titles: ['Daraz Online Order', 'Odel Lifestyle Purchase', 'Abans Home Accessory'], min: 2800, max: 6800 },
    { cat: 'clothing', titles: ['Fashion Bug Outfit', 'Nolimit Casual Wear'], min: 2400, max: 5200 },
    { cat: 'personal_care', titles: ['Salon & Grooming', 'Skincare Restock'], min: 1600, max: 3500 },
    { cat: 'books', titles: ['Sarasavi Bookshop Order', 'Technical E-Book Purchase'], min: 1800, max: 4200 },
    { cat: 'course_fees', titles: ['Udemy Workshop Fee', 'Online Data Course'], min: 3500, max: 7500 },
    { cat: 'pharmacy', titles: ['Osu Sala Pharmacy', 'Healthguard Vitamins'], min: 950, max: 2600 },
    { cat: 'medical', titles: ['Clinic Consultation', 'Dental Checkup'], min: 2500, max: 5500 },
    { cat: 'gifts', titles: ['Birthday Gift Purchase', 'Family Occasion Present'], min: 2200, max: 6500 },
    { cat: 'travel', titles: ['Kandy Weekend Getaway', 'Galle Fort Day Trip'], min: 5500, max: 12500 },
    { cat: 'household', titles: ['Apartment Rent Contribution', 'Home Supplies & Detergent'], min: 24000, max: 29500 },
  ];

  for (let m = 12; m >= 1; m -= 1) {
    // 8 recurring subscriptions every historical month -> 96 recurring entries (capped cleanly across months)
    // Seed 6 months for secondary subs, 12 months for core 5 subs so total expenses hit ~250 cleanly
    recurringMonthlyTemplates.forEach((sub, sIdx) => {
      if (m <= 6 || sIdx < 4) {
        pushTx(`hist-sub-${m}-${sIdx}`, {
          title: sub.title,
          category: catMap[sub.cat],
          type: 'expense',
          amount: sub.amount,
          date: buildDateInMonth(m, sub.day, 9, now),
          paymentMethod: 'Card',
          isRecurring: true,
          description: sub.desc,
        });
      }
    });

    // ~11 varied category expenses per month across the 25 expense categories (~132 items)
    // Keep m === 1..2 Food & Transport slightly moderate so current 30d Food/Transport shows clear growth
    for (let k = 0; k < 11; k += 1) {
      const poolIndex = (m * 7 + k * 3) % histPools.length;
      const item = histPools[poolIndex];
      const title = item.titles[(m + k) % item.titles.length];
      let amount = seededInt(m * 97 + k * 19 + poolIndex, item.min, item.max);

      // Keep recent prior-month food/transport moderate for clear analytics spike contrast
      if (m <= 2 && ['groceries', 'restaurant', 'coffee', 'fast_food', 'fuel', 'taxi', 'bus', 'train'].includes(item.cat)) {
        amount = Math.round(amount * 0.68);
      }

      const txDate = buildDateInMonth(m, ((k * 2 + m) % 27) + 1, 10 + (k % 10), now);
      pushTx(`hist-exp-${m}-${k}`, {
        title,
        category: catMap[item.cat],
        type: 'expense',
        amount,
        date: txDate,
        paymentMethod: k % 4 === 0 ? 'Cash' : k % 5 === 0 ? 'Bank Transfer' : 'Card',
        description: `Historical Sri Lankan LKR expense (${moment(txDate).format('MMM YYYY')})`,
      });
    }
  }

  return transactions;
}

async function seedDemoData({ useExistingConnection = false } = {}) {
  validateEnvironment();

  const manageConnection = !useExistingConnection;
  try {
    if (manageConnection) {
      await mongoose.connect(process.env.MONGO_URI);
      console.log(`Connected to MongoDB: ${mongoose.connection.host}`);
    }

    const demoPassword = process.env.DEMO_USER_PASSWORD;
    if (!demoPassword || demoPassword.length < 6) {
      throw new Error(
        'DEMO_USER_PASSWORD environment variable is required (min 6 characters) to seed the development demo account.'
      );
    }

    const existingDemoUser = await User.findOne({ email: DEMO_EMAIL });
    if (existingDemoUser && existingDemoUser.accountType !== 'demo' && !existingDemoUser.isDemo) {
      throw new Error(
        `SAFETY ABORT: User ${DEMO_EMAIL} exists without demo flags (isDemo/accountType='demo'). Refusing to overwrite.`
      );
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(demoPassword, salt);

    let demoUser;
    if (existingDemoUser) {
      existingDemoUser.fullName = DEMO_NAME;
      existingDemoUser.passwordHash = passwordHash;
      existingDemoUser.currency = 'LKR';
      existingDemoUser.accountType = 'demo';
      existingDemoUser.isDemo = true;
      existingDemoUser.authProvider = 'local';
      existingDemoUser.isVerified = true;
      existingDemoUser.location = 'Colombo, Sri Lanka';
      existingDemoUser.phone = '+94 77 245 8910';
      existingDemoUser.bio = 'DEMO ACCOUNT — Populated with realistic Sri Lankan (LKR) financial records for CoinKeeper LK testing.';
      demoUser = await existingDemoUser.save();
    } else {
      demoUser = await User.create({
        _id: deterministicObjectId(`user:${DEMO_EMAIL}`),
        fullName: DEMO_NAME,
        email: DEMO_EMAIL,
        passwordHash,
        currency: 'LKR',
        accountType: 'demo',
        isDemo: true,
        authProvider: 'local',
        isVerified: true,
        location: 'Colombo, Sri Lanka',
        phone: '+94 77 245 8910',
        bio: 'DEMO ACCOUNT — Populated with realistic Sri Lankan (LKR) financial records for CoinKeeper LK testing.',
      });
    }

    // Remove ONLY this verified demo user's previous demo records before re-inserting deterministically
    await Promise.all([
      Transaction.deleteMany({ user: demoUser._id }),
      Budget.deleteMany({ user: demoUser._id }),
      Goal.deleteMany({ user: demoUser._id }),
      Category.deleteMany({ user: demoUser._id }),
      Notification.deleteMany({ user: demoUser._id }),
    ]);

    // 1. Insert 30 Categories
    const categoryDocs = CATEGORIES_SPEC.map((spec) => ({
      _id: deterministicObjectId(`cat:${spec.key}`),
      user: demoUser._id,
      name: spec.name,
      icon: spec.icon,
      color: spec.color,
    }));
    await Category.insertMany(categoryDocs);

    const catMap = {};
    CATEGORIES_SPEC.forEach((spec, idx) => {
      catMap[spec.key] = categoryDocs[idx]._id;
    });

    // 2. Insert Income & Expense Transactions (13 months including subscriptions & bills)
    const now = new Date();
    const transactions = buildTransactions(demoUser._id, catMap, now);
    await Transaction.insertMany(transactions);

    // 3. Insert 12 Monthly Budgets for the current calendar month matching actual seeded expenses
    const monthStart = moment(now).startOf('month').toDate();
    const monthEnd = moment(now).endOf('month').toDate();

    const BUDGET_SPEC = [
      { key: 'groceries', name: 'Food & Groceries', limitAmount: 25000, alertPercentage: 80 },
      { key: 'fuel', name: 'Transportation & Fuel', limitAmount: 15000, alertPercentage: 80 },
      { key: 'electricity', name: 'Home Electricity', limitAmount: 12000, alertPercentage: 80 },
      { key: 'shopping', name: 'Shopping Budget', limitAmount: 10000, alertPercentage: 80 },
      { key: 'entertainment', name: 'Entertainment Budget', limitAmount: 5000, alertPercentage: 80 },
      { key: 'restaurant', name: 'Dining Out', limitAmount: 12000, alertPercentage: 80 },
      { key: 'internet', name: 'Internet & Broadband', limitAmount: 6000, alertPercentage: 80 },
      { key: 'mobile_bills', name: 'Mobile Bills', limitAmount: 5000, alertPercentage: 80 },
      { key: 'coffee', name: 'Coffee & Cafes', limitAmount: 4500, alertPercentage: 80 },
      { key: 'taxi', name: 'City Taxi Rides', limitAmount: 6000, alertPercentage: 80 },
      { key: 'clothing', name: 'Clothing & Apparel', limitAmount: 8000, alertPercentage: 80 },
      { key: 'personal_care', name: 'Personal Care & Fitness', limitAmount: 7500, alertPercentage: 80 },
    ];

    const budgetDocs = BUDGET_SPEC.map((b) => ({
      _id: deterministicObjectId(`budget:${b.key}`),
      user: demoUser._id,
      name: b.name,
      category: catMap[b.key],
      limitAmount: b.limitAmount,
      period: 'monthly',
      startDate: monthStart,
      endDate: monthEnd,
      alertPercentage: b.alertPercentage,
    }));
    await Budget.insertMany(budgetDocs);

    // 4. Insert 5 Savings Goals
    const GOAL_SPEC = [
      {
        key: 'laptop',
        name: 'New Laptop',
        targetAmount: 250000,
        currentAmount: 165000,
        deadline: moment(now).add(4, 'months').toDate(),
        description: 'Workstation upgrade fund (LKR Demo Goal)',
        icon: 'Laptop',
      },
      {
        key: 'emergency',
        name: 'Emergency Fund',
        targetAmount: 150000,
        currentAmount: 150000,
        deadline: moment(now).add(1, 'months').toDate(),
        description: 'Completed 6-month reserve fund (Demo Completed)',
        icon: 'Target',
      },
      {
        key: 'education',
        name: 'Education',
        targetAmount: 100000,
        currentAmount: 45000,
        deadline: moment(now).add(6, 'months').toDate(),
        description: 'Postgraduate & cloud certification fund (Demo)',
        icon: 'GraduationCap',
      },
      {
        key: 'phone',
        name: 'New Phone',
        targetAmount: 120000,
        currentAmount: 96000,
        deadline: moment(now).add(2, 'months').toDate(),
        description: 'Nearly funded smartphone upgrade (80% Demo)',
        icon: 'Smartphone',
      },
      {
        key: 'travel',
        name: 'Travel Fund',
        targetAmount: 80000,
        currentAmount: 20000,
        deadline: moment(now).add(8, 'months').toDate(),
        description: 'Ella & East Coast getaway savings (Demo)',
        icon: 'Plane',
      },
    ];

    const goalDocs = GOAL_SPEC.map((g) => ({
      _id: deterministicObjectId(`goal:${g.key}`),
      user: demoUser._id,
      name: g.name,
      targetAmount: g.targetAmount,
      currentAmount: g.currentAmount,
      deadline: g.deadline,
      description: g.description,
      icon: g.icon,
    }));
    await Goal.insertMany(goalDocs);

    const DEMO_NOTIFICATIONS = [
      {
        key: 'budget-exceeded-shopping',
        type: 'budget_exceeded',
        category: 'budget',
        title: 'Shopping Budget budget exceeded',
        message: 'Spent LKR 12,400 of LKR 10,000 (124%).',
        severity: 'danger',
        link: '/budgets',
        isRead: false,
        hoursAgo: 2,
      },
      {
        key: 'budget-exceeded-taxi',
        type: 'budget_exceeded',
        category: 'budget',
        title: 'City Taxi Rides budget exceeded',
        message: 'Spent LKR 6,900 of LKR 6,000 (115%).',
        severity: 'danger',
        link: '/budgets',
        isRead: false,
        hoursAgo: 4,
      },
      {
        key: 'budget-100-entertainment',
        type: 'budget_100',
        category: 'budget',
        title: 'Entertainment Budget reached 100%',
        message: 'You have used your full LKR 5,000 budget for Entertainment.',
        severity: 'warning',
        link: '/budgets',
        isRead: false,
        hoursAgo: 7,
      },
      {
        key: 'budget-80-groceries',
        type: 'budget_80',
        category: 'budget',
        title: 'Food & Groceries reached 83%',
        message: 'Spent LKR 20,750 of LKR 25,000 (80% alert threshold).',
        severity: 'warning',
        link: '/budgets',
        isRead: false,
        hoursAgo: 10,
      },
      {
        key: 'budget-80-fuel',
        type: 'budget_80',
        category: 'budget',
        title: 'Transportation & Fuel reached 85%',
        message: 'Spent LKR 12,800 of LKR 15,000 (80% alert threshold).',
        severity: 'warning',
        link: '/budgets',
        isRead: true,
        hoursAgo: 18,
      },
      {
        key: 'goal-completed-emergency',
        type: 'goal_completed',
        category: 'goal',
        title: 'Savings goal completed: Emergency Fund',
        message: 'Congratulations! You reached LKR 150,000 (100%).',
        severity: 'success',
        link: '/goals',
        isRead: false,
        hoursAgo: 12,
      },
      {
        key: 'goal-progress-phone',
        type: 'goal_progress',
        category: 'goal',
        title: 'Goal progress updated: New Phone',
        message: 'Saved LKR 96,000 of LKR 120,000 (80%).',
        severity: 'success',
        link: '/goals',
        isRead: false,
        hoursAgo: 20,
      },
      {
        key: 'goal-created-travel',
        type: 'goal_created',
        category: 'goal',
        title: 'New savings goal: Travel Fund',
        message: 'Target set to LKR 80,000.',
        severity: 'info',
        link: '/goals',
        isRead: true,
        hoursAgo: 72,
      },
      {
        key: 'expense-added-tire',
        type: 'expense_added',
        category: 'expense',
        title: 'New expense added: Vehicle Tire & Brake Overhaul',
        message: 'LKR 34,500 recorded under Vehicle Maintenance.',
        severity: 'info',
        link: '/expenses',
        isRead: false,
        hoursAgo: 14,
      },
      {
        key: 'expense-updated-arpico',
        type: 'expense_updated',
        category: 'expense',
        title: 'Expense updated: Arpico Organic & Pantry',
        message: 'Updated expense amount is LKR 5,400.',
        severity: 'info',
        link: '/expenses',
        isRead: true,
        hoursAgo: 36,
      },
      {
        key: 'income-added-bonus',
        type: 'income_added',
        category: 'income',
        title: 'New income recorded: Year-End Performance Bonus',
        message: '+LKR 18,500 added to your income records.',
        severity: 'success',
        link: '/income',
        isRead: false,
        hoursAgo: 16,
      },
      {
        key: 'account-security-verified',
        type: 'security_alert',
        category: 'account',
        title: 'Email address verified',
        message: 'Your demo account email verification and security status are active.',
        severity: 'success',
        link: '/profile',
        isRead: true,
        hoursAgo: 96,
      },
    ];

    const notificationDocs = DEMO_NOTIFICATIONS.map((n) => {
      const ts = moment(now).subtract(n.hoursAgo, 'hours').toDate();
      return {
        _id: deterministicObjectId(`notif:${n.key}`),
        user: demoUser._id,
        type: n.type,
        category: n.category,
        title: n.title,
        message: n.message,
        severity: n.severity,
        link: n.link,
        isRead: n.isRead,
        readAt: n.isRead ? ts : null,
        eventKey: `demo:${n.key}`,
        createdAt: ts,
        updatedAt: ts,
      };
    });
    await Notification.insertMany(notificationDocs);

    const incomeCount = transactions.filter((t) => t.type === 'income').length;
    const expenseCount = transactions.filter((t) => t.type === 'expense').length;
    const recurringCount = transactions.filter((t) => t.type === 'expense' && t.isRecurring).length;
    const billCount = transactions.filter((t) => (t.description || '').includes('[DEMO BILL')).length;

    console.log('\n=== CoinKeeper LK Demo Data Seeded Successfully ===');
    console.log(`Demo User        : ${demoUser.fullName} <${demoUser.email}> [${demoUser.accountType.toUpperCase()}]`);
    console.log(`Currency         : ${demoUser.currency}`);
    console.log(`Categories       : ${categoryDocs.length}`);
    console.log(`Income Tx        : ${incomeCount}`);
    console.log(`Expense Tx       : ${expenseCount} (Total Tx: ${transactions.length})`);
    console.log(`Recurring Tx     : ${recurringCount} (covering 8 recurring subscription services)`);
    console.log(`Bill Records     : ${billCount} (paid, upcoming pending & overdue pending)`);
    console.log(`Monthly Budgets  : ${budgetDocs.length}`);
    console.log(`Savings Goals    : ${goalDocs.length}`);
    console.log('Non-demo records in MongoDB were left completely untouched.\n');

    return {
      demoUser,
      counts: {
        categories: categoryDocs.length,
        incomeTransactions: incomeCount,
        expenseTransactions: expenseCount,
        totalTransactions: transactions.length,
        recurringSubscriptions: recurringCount,
        bills: billCount,
        budgets: budgetDocs.length,
        goals: goalDocs.length,
      },
    };
  } catch (err) {
    if (manageConnection) {
      console.error(`Demo Seed Error: ${err.message}`);
      process.exitCode = 1;
      return null;
    }
    throw err;
  } finally {
    if (manageConnection && mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

async function runCli() {
  validateEnvironment();

  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) {
    console.log('Usage:');
    console.log('  node scripts/seedDemoData.js          Seed idempotent demo data for demo@coinkeeper.lk');
    console.log('  node scripts/seedDemoData.js --clean  Safely remove ONLY demo@coinkeeper.lk and its demo records');
    return;
  }

  if (args.includes('--clean') || args.includes('--remove')) {
    try {
      await mongoose.connect(process.env.MONGO_URI);
      console.log(`Connected to MongoDB: ${mongoose.connection.host}`);
      await cleanDemoData();
    } catch (err) {
      console.error(`Demo Clean Error: ${err.message}`);
      process.exitCode = 1;
    } finally {
      if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
      }
    }
    return;
  }

  await seedDemoData({ useExistingConnection: false });
}

if (require.main === module) {
  runCli();
}

module.exports = {
  DEMO_EMAIL,
  seedDemoData,
  cleanDemoData,
};
