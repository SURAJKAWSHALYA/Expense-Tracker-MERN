import { Link } from 'react-router-dom';
import PublicPageLayout from '../../components/layout/PublicPageLayout';
import { BRAND } from '../../config/brand';

export default function AboutPage() {
  return (
    <PublicPageLayout>
      <div className="mx-auto max-w-5xl px-6 space-y-10">
        <div className="rounded-[32px] border border-[#E8E5F0] dark:border-white/10 bg-white dark:bg-slate-900/45 p-8 sm:p-12 space-y-6">
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#6D4AFF] dark:text-yellow-400">
            About {BRAND.name}
          </p>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            Built for transparent personal finance tracking in Sri Lanka
          </h1>
          <p className="text-base leading-8 text-[#6B667A] dark:text-slate-300">
            {BRAND.name} is a MERN Stack (MongoDB, Express.js, React, Node.js) application focused on practical everyday money management: recording income and expenses, monitoring category budgets with threshold alerts, tracking savings goals, and exporting accurate CSV or JSON reports.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/features" className="px-5 py-2.5 rounded-full text-sm font-bold bg-[#6D4AFF] text-white dark:bg-yellow-400 dark:text-slate-950">
              Explore Features
            </Link>
            <Link to="/pricing" className="px-5 py-2.5 rounded-full text-sm font-bold border border-[#E8E5F0] dark:border-white/15">
              View Plans
            </Link>
          </div>
        </div>

        <section id="updates" className="rounded-[32px] border border-[#E8E5F0] dark:border-white/10 bg-white dark:bg-slate-900/45 p-8 sm:p-12 space-y-6 scroll-mt-28">
          <h2 className="text-2xl font-bold">Recent Platform Updates</h2>
          <div className="space-y-4 text-sm text-[#6B667A] dark:text-slate-300">
            <div className="p-4 rounded-2xl bg-[#F8F7FF] dark:bg-white/5 border border-[#E8E5F0] dark:border-white/10">
              <p className="font-bold text-[#171326] dark:text-white">Analytics &amp; 7 Financial Report Views</p>
              <p className="mt-1">Added Monthly, Yearly, Income, Expenses, Categories, Savings, and Budget Performance views with 5 chart types and CSV/printable exports.</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#F8F7FF] dark:bg-white/5 border border-[#E8E5F0] dark:border-white/10">
              <p className="font-bold text-[#171326] dark:text-white">MongoDB Notification System &amp; Persistent Settings</p>
              <p className="mt-1">Added real-time notification persistence, category alert toggles, regional date/time formatting, and personal data exports/deletion controls.</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#F8F7FF] dark:bg-white/5 border border-[#E8E5F0] dark:border-white/10">
              <p className="font-bold text-[#171326] dark:text-white">Light &amp; Dark Fintech Theme System</p>
              <p className="mt-1">Introduced full Light, Dark, and System theme support persisted in MongoDB.</p>
            </div>
          </div>
        </section>
      </div>
    </PublicPageLayout>
  );
}
