import { motion } from 'framer-motion';
import { CheckCircle2, PieChart, ShieldCheck, Wallet } from 'lucide-react';
import { BRAND } from '../../config/brand';

const highlights = [
  {
    title: 'Built for Sri Lankan Rupees (LKR)',
    badge: 'Local Focus',
    icon: Wallet,
    description:
      'Designed with LKR-first currency formatting, 30+ realistic income and spending categories, and multi-currency display support without misleading conversions.',
  },
  {
    title: 'Real Database Calculations',
    badge: 'MongoDB Aggregations',
    icon: PieChart,
    description:
      'Every summary card, budget percentage, savings goal tracker, and analytics report computes live totals directly from your stored transactions.',
  },
  {
    title: 'Your Data Under Your Control',
    badge: 'Privacy First',
    icon: ShieldCheck,
    description:
      'Authenticated user isolation, hashed local passwords, CSV & JSON personal exports, and one-click account data deletion controls in Settings.',
  },
];

export default function Testimonials() {
  return (
    <motion.section
      id="why-coinkeeper"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55 }}
      className="mx-auto w-full max-w-7xl px-6 pb-24 md:px-8"
    >
      <div className="mb-14 text-center">
        <p className="text-sm uppercase tracking-[0.26em] text-[#6D4AFF] dark:text-yellow-400 transition-colors">
          Why {BRAND.name}
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#171326] dark:text-white sm:text-4xl transition-colors">
          Clarity, accuracy, and full data ownership
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-lg leading-8 text-[#6B667A] dark:text-slate-300 transition-colors">
          Every chart, alert, and report is grounded in your real financial records.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {highlights.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="flex flex-col gap-5 rounded-[28px] border border-[#E8E5F0] dark:border-white/10 bg-white dark:bg-slate-900/40 p-8 shadow-[0_8px_28px_rgba(23,19,38,0.045)] dark:shadow-2xl backdrop-blur-md transition-colors duration-300"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F0EBFF] text-[#6D4AFF] dark:bg-white/10 dark:text-yellow-400">
                  <Icon size={22} />
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full bg-[#ECFCCB] text-[#16A34A] dark:bg-fintech-accent/15 dark:text-fintech-accent">
                  <CheckCircle2 size={12} />
                  {item.badge}
                </span>
              </div>
              <h3 className="text-xl font-semibold text-[#171326] dark:text-white">{item.title}</h3>
              <p className="text-sm leading-7 text-[#6B667A] dark:text-slate-300">{item.description}</p>
            </div>
          );
        })}
      </div>
    </motion.section>
  );
}
