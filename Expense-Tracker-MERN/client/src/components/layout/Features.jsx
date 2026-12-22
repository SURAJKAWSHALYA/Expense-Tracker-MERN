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
} from 'lucide-react';
import { BRAND } from '../../config/brand';
import TiltGlassCard from '../landing/TiltGlassCard';

const features = [
  {
    title: 'Income Tracking',
    description: 'Record salary, freelance, business, and bonus income with category filtering, sorting, and monthly summaries.',
    icon: TrendingUp,
    color: 'from-[#16A34A] to-[#84CC16]',
    tag: 'Income',
    to: '/features#income',
  },
  {
    title: 'Expense Management',
    description: 'Log, edit, delete, search, and categorize every expense in LKR or your chosen display currency.',
    icon: Receipt,
    color: 'from-[#6D4AFF] to-[#8B5CF6]',
    tag: 'Expenses',
    to: '/features#expenses',
  },
  {
    title: 'Budget Planning',
    description: 'Create monthly, yearly, or custom-period category budgets with 80%, 100%, and exceeded alerts.',
    icon: CreditCard,
    color: 'from-amber-500 to-yellow-400',
    tag: 'Budgets',
    to: '/features#budgets',
  },
  {
    title: 'Savings Goals',
    description: 'Set target amounts and deadlines, add funds anytime without duplicating transactions, and track completion.',
    icon: Target,
    color: 'from-[#6D4AFF] to-fuchsia-500',
    tag: 'Goals',
    to: '/features#goals',
  },
  {
    title: 'Financial Analytics',
    description: 'Explore Monthly, Yearly, Category, Savings, and Budget Performance reports with 5 interactive chart types and CSV export.',
    icon: PieChart,
    color: 'from-[#8B5CF6] to-amber-400',
    tag: 'Reports',
    to: '/features#analytics',
  },
  {
    title: 'Transaction History',
    description: 'Paginated ledger with global search across transactions, categories, payment methods, and statuses.',
    icon: ArrowDownUp,
    color: 'from-[#8B5CF6] to-[#6D4AFF]',
    tag: 'Ledger',
    to: '/features#transactions',
  },
  {
    title: 'Notifications',
    description: 'MongoDB-backed notifications for expenses, income, budget thresholds, savings goals, and account security.',
    icon: Bell,
    color: 'from-[#16A34A] to-[#b2ff05]',
    tag: 'Alerts',
    to: '/features#notifications',
  },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

export default function Features() {
  return (
    <motion.section
      id="services"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      variants={containerVariants}
      className="mx-auto w-full max-w-7xl px-5 sm:px-8 pb-24"
    >
      <motion.div variants={cardVariants} className="mb-14 text-center">
        <p className="text-sm uppercase tracking-[0.26em] text-[#6D4AFF] dark:text-yellow-400 transition-colors">
          Available Capabilities
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#171326] dark:text-white sm:text-4xl transition-colors">
          Built around real money workflows
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-lg leading-8 text-[#6B667A] dark:text-slate-300 transition-colors">
          {BRAND.name} brings income, expenses, budgets, savings goals, reports, and alerts together in one responsive workspace.
        </p>
      </motion.div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <motion.div key={feature.title} variants={cardVariants}>
              <TiltGlassCard className="h-full" glowColor="rgba(139, 92, 246, 0.15)">
                <Link
                  to={feature.to}
                  className="group relative flex h-full flex-col gap-5 p-8"
                >
                  <span className="absolute right-5 top-5 rounded-full bg-[#F8F7FF] border border-[#E8E5F0] dark:border-white/10 dark:bg-white/10 px-3 py-1 text-xs font-semibold text-[#6D4AFF] dark:text-yellow-400 transition-colors">
                    {feature.tag}
                  </span>

                  <div className={`flex h-14 w-14 items-center justify-center rounded-3xl bg-gradient-to-br ${feature.color} text-white shadow-lg`}>
                    <Icon size={22} />
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-xl font-semibold text-[#171326] dark:text-white transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-base leading-7 text-[#6B667A] dark:text-slate-300 transition-colors">
                      {feature.description}
                    </p>
                  </div>

                  <div className="mt-auto">
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#6D4AFF] dark:text-yellow-400 transition group-hover:gap-2 group-hover:text-[#8B5CF6] dark:group-hover:text-yellow-300">
                      Explore {feature.title}
                      <span className="transition-transform group-hover:translate-x-0.5">→</span>
                    </span>
                  </div>
                </Link>
              </TiltGlassCard>
            </motion.div>
          );
        })}
      </div>
    </motion.section>
  );
}
