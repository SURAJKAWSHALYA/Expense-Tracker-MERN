import { Link } from 'react-router-dom';
import { BookOpen, Bell, CreditCard, Download, Shield, Target } from 'lucide-react';
import PublicPageLayout from '../../components/layout/PublicPageLayout';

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
      <div className="mx-auto max-w-6xl px-6 space-y-10">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#6D4AFF] dark:text-yellow-400">
            Help Center
          </p>
          <h1 className="text-4xl font-black tracking-tight sm:text-5xl">How to use CoinKeeper LK</h1>
          <p className="text-sm sm:text-base text-[#6B667A] dark:text-slate-300">
            Practical documentation for every feature available inside CoinKeeper LK.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {topics.map((t) => {
            const Icon = t.icon;
            return (
              <div
                key={t.title}
                className="rounded-[26px] border border-[#E8E5F0] dark:border-white/10 bg-white dark:bg-slate-900/45 p-7 space-y-3 shadow-sm"
              >
                <div className="p-3 w-fit rounded-2xl bg-[#F0EBFF] text-[#6D4AFF] dark:bg-fintech-primary/20 dark:text-fintech-accent">
                  <Icon size={20} />
                </div>
                <h2 className="text-lg font-bold text-[#171326] dark:text-white">{t.title}</h2>
                <p className="text-sm leading-6 text-[#6B667A] dark:text-slate-300">{t.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl border border-[#E8E5F0] dark:border-white/10 bg-white dark:bg-slate-900/45 p-6 text-center space-y-3">
          <p className="text-sm text-[#6B667A] dark:text-slate-300">
            Check our <Link to="/faq" className="font-bold text-[#6D4AFF] dark:text-yellow-400 underline">FAQ</Link> or contact us at <Link to="/contact" className="font-bold text-[#6D4AFF] dark:text-yellow-400 underline">Contact Support</Link> for further help.
          </p>
        </div>
      </div>
    </PublicPageLayout>
  );
}
