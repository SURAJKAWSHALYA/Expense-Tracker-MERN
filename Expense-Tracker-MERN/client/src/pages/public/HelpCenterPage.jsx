import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Bell, CreditCard, Download, Shield, Target } from 'lucide-react';
import PublicPageLayout from '../../components/layout/PublicPageLayout';
import TiltGlassCard from '../../components/landing/TiltGlassCard';

const topics = [
  {
    icon: BookOpen,
    title: 'Tracking Income & Expenses',
    desc: 'Use the + button or Expenses/Income pages to log transactions, pick or create categories, attach payment methods, filter by date or category, and sort by date or amount.',
  },
  {
    icon: CreditCard,
    title: 'Setting Up Category Budgets',
    desc: 'Create monthly, yearly, or custom-period budgets on the Budgets page. CoinKeeper LK evaluates actual transactions within your budget dates across 4 statuses: Normal Usage, Approaching Limit (80%), Limit Reached (100%), and Budget Exceeded.',
  },
  {
    icon: Target,
    title: 'Managing Savings Goals',
    desc: 'Create savings targets with deadlines and use Add Funds to increase your goal balance directly without creating duplicate income or expense transactions.',
  },
  {
    icon: Bell,
    title: 'Notifications & Alert Controls',
    desc: 'Click the header bell icon to read or delete alerts, or visit /notifications to filter by status and category. Toggle individual notification categories anytime in Settings.',
  },
  {
    icon: Download,
    title: 'Exporting Reports & Personal Data',
    desc: 'Export filtered CSV transaction lists and analytics reports from /analytics, or download full JSON archives from Settings -> Data Management.',
  },
  {
    icon: Shield,
    title: 'Security, Passwords & Account Deletion',
    desc: 'Change local passwords in Profile or Settings, review your active session, delete stored financial data, or permanently delete your account using typed DELETE confirmation.',
  },
];

export default function HelpCenterPage() {
  return (
    <PublicPageLayout>
      <div className="mx-auto max-w-6xl px-5 sm:px-6 space-y-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto space-y-3"
        >
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#6D4AFF] dark:text-yellow-400">
            Help Center
          </p>
          <h1 className="text-4xl font-black tracking-tight text-[#171326] dark:text-white sm:text-5xl">
            How to use CoinKeeper LK
          </h1>
          <p className="text-sm sm:text-base text-[#6B667A] dark:text-slate-300">
            Practical documentation for every feature available inside CoinKeeper LK.
          </p>
        </motion.div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {topics.map((t, idx) => {
            const Icon = t.icon;
            return (
              <motion.div
                key={t.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: (idx % 3) * 0.06 }}
              >
                <TiltGlassCard className="h-full" glowColor="rgba(139, 92, 246, 0.15)">
                  <div className="p-7 space-y-3 h-full">
                    <div className="p-3 w-fit rounded-2xl bg-[#F0EBFF] text-[#6D4AFF] dark:bg-fintech-primary/20 dark:text-fintech-accent">
                      <Icon size={20} />
                    </div>
                    <h2 className="text-lg font-bold text-[#171326] dark:text-white">{t.title}</h2>
                    <p className="text-sm leading-6 text-[#6B667A] dark:text-slate-300">{t.desc}</p>
                  </div>
                </TiltGlassCard>
              </motion.div>
            );
          })}
        </div>

        <TiltGlassCard glowColor="rgba(250, 204, 21, 0.12)">
          <div className="p-6 text-center space-y-3">
            <p className="text-sm text-[#6B667A] dark:text-slate-300">
              Check our <Link to="/faq" className="font-bold text-[#6D4AFF] dark:text-yellow-400 underline">FAQ</Link> or contact us at <Link to="/contact" className="font-bold text-[#6D4AFF] dark:text-yellow-400 underline">Contact Support</Link> for further help.
            </p>
          </div>
        </TiltGlassCard>
      </div>
    </PublicPageLayout>
  );
}
