import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  Receipt,
  CreditCard,
  Target,
  PieChart,
  ArrowDownUp,
  Bell,
  ArrowRight,
} from 'lucide-react';
import PublicPageLayout from '../../components/layout/PublicPageLayout';
import TiltGlassCard from '../../components/landing/TiltGlassCard';
import MagneticButton from '../../components/landing/MagneticButton';
import MotionIllustration from '../../components/ui/MotionIllustration';

const featureDetails = [
  {
    id: 'income',
    title: 'Income Tracking',
    icon: TrendingUp,
    illustration: '/assets/illustrations/income-wallet.png',
    summary: 'Record salary, freelance, business, and bonus income with category filtering and monthly comparisons.',
    bullets: [
      'Add, edit, delete, and view detailed income records',
      'Filter by date range, category, and search terms; sort by date or amount',
      'Live monthly total and top income source breakdown chart',
    ],
  },
  {
    id: 'expenses',
    title: 'Expense Management',
    icon: Receipt,
    illustration: '/assets/illustrations/expense-shopping.png',
    summary: 'Capture daily spending in LKR or your chosen display currency across customizable categories.',
    bullets: [
      'Full expense CRUD with amount, date, payment method, and category validation',
      'Daily average (MTD), monthly total, and category distribution visualization',
      'Search, filter by category/date, and sort ascending or descending',
    ],
  },
  {
    id: 'budgets',
    title: 'Budget Planning',
    icon: CreditCard,
    illustration: '/assets/illustrations/budget-calculator.png',
    summary: 'Control spending with monthly, yearly, and custom-period category budgets backed by actual transactions.',
    bullets: [
      'Supports monthly, yearly, and custom date range budgets per category',
      'Real-time tracking of spent amount, remaining balance, and usage percentage',
      'Four alert statuses: Normal Usage, Approaching Limit, Limit Reached (100%), and Budget Exceeded',
    ],
  },
  {
    id: 'goals',
    title: 'Savings Goals',
    icon: Target,
    illustration: '/assets/illustrations/savings-piggybank.png',
    summary: 'Stay focused on targets like an Emergency Fund, Laptop, Education, or Travel Fund.',
    bullets: [
      'Create, edit, and delete savings goals with target amounts and target dates',
      'Add funds directly without creating duplicate income or expense entries',
      'Track completion percentage, remaining target amount, and completed goal milestones',
    ],
  },
  {
    id: 'analytics',
    title: 'Financial Analytics & Reports',
    icon: PieChart,
    illustration: '/assets/illustrations/analytics-dashboard.png',
    summary: 'Inspect cash flow trends across 7 report views and 5 interactive chart types backed by MongoDB.',
    bullets: [
      'Monthly, Yearly, Income, Expenses, Categories, Savings, and Budget Performance reports',
      'Bar, Donut, Pie, Line, and Area charts with year, month, category, and type filters',
      'Statistical Smart Insights & Forecasts plus CSV report downloads and printable views',
    ],
  },
  {
    id: 'transactions',
    title: 'Transaction History & Search',
    icon: ArrowDownUp,
    illustration: '/assets/illustrations/transaction-cards.png',
    summary: 'Unified ledger of all income and expense records with global header search.',
    bullets: [
      'Paginated transaction history with category, date range, type, and sort controls',
      'Global navigation search bar across transactions, expenses, income, categories, and budgets',
      'Recurring transaction indicators and status badges',
    ],
  },
  {
    id: 'notifications',
    title: 'Notifications Center',
    icon: Bell,
    illustration: '/assets/illustrations/security-shield.png',
    summary: 'Persistent MongoDB notifications keeping you informed without duplicate alerts.',
    bullets: [
      'Notifications for expense CRUD, new income, budget 80%/100%/exceeded alerts, goal progress, and security events',
      'Header bell dropdown with unread count, mark read, mark all read, and delete actions',
      'Dedicated /notifications page with All/Unread/Read tabs and category filters',
    ],
  },
];

export default function FeaturesPage() {
  return (
    <PublicPageLayout>
      <div className="mx-auto max-w-6xl px-5 sm:px-6 space-y-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="text-center max-w-3xl mx-auto space-y-4"
        >
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#6D4AFF] dark:text-yellow-400">
            Platform Features
          </p>
          <h1 className="text-4xl font-black tracking-tight text-[#171326] dark:text-white sm:text-5xl">
            Everything built into CoinKeeper LK
          </h1>
          <p className="text-base sm:text-lg text-[#6B667A] dark:text-slate-300">
            Every feature below is connected to live MongoDB APIs and ready for daily personal finance management.
          </p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2">
          {featureDetails.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.section
                key={item.id}
                id={item.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.5, delay: (idx % 2) * 0.08 }}
                className="scroll-mt-28 h-full"
              >
                <TiltGlassCard className="h-full" glowColor="rgba(139, 92, 246, 0.16)">
                  <div className="flex h-full flex-col gap-4 p-7">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        <div className="p-3 rounded-2xl bg-[#F0EBFF] text-[#6D4AFF] dark:bg-fintech-primary/20 dark:text-fintech-accent">
                          <Icon size={22} />
                        </div>
                        <h2 className="text-xl font-bold text-[#171326] dark:text-white">{item.title}</h2>
                      </div>
                      <MotionIllustration
                        src={item.illustration}
                        alt={item.title}
                        preset="analytics"
                        glow="violet"
                        className="hidden sm:inline-flex h-14 w-16 shrink-0"
                      />
                    </div>
                    <p className="text-sm text-[#6B667A] dark:text-slate-300 leading-relaxed">{item.summary}</p>
                    <ul className="space-y-2 text-xs sm:text-sm text-[#171326]/90 dark:text-slate-200 mt-auto">
                      {item.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-2">
                          <span className="text-[#16A34A] dark:text-fintech-accent font-bold">✓</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </TiltGlassCard>
              </motion.section>
            );
          })}
        </div>

        <div className="text-center pt-4">
          <Link to="/register">
            <MagneticButton type="button" variant="primary" className="px-8 py-3.5 text-sm font-bold">
              Create Your Free Account
              <ArrowRight size={16} />
            </MagneticButton>
          </Link>
        </div>
      </div>
    </PublicPageLayout>
  );
}
