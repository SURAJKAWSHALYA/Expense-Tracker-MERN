import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import MagneticButton from '../landing/MagneticButton';

export default function CTA() {
  return (
    <motion.section
      id="tools"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.65, ease: 'easeOut' }}
      className="mx-auto w-full max-w-7xl px-5 pb-24 sm:px-8"
    >
      <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#6D4AFF] to-[#8B5CF6] dark:from-[#2e1065]/90 dark:via-[#160d24]/95 dark:to-[#1e1b4b]/90 p-10 shadow-[0_24px_60px_rgba(109,74,255,0.25)] dark:shadow-2xl backdrop-blur-xl border border-[#6D4AFF]/20 dark:border-white/10 sm:p-14 transition-colors duration-300">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute right-0 top-0 h-80 w-80 rounded-full bg-white/15 dark:bg-fintech-primary/20 blur-3xl mix-blend-screen" />
          <div className="absolute left-0 bottom-0 h-64 w-64 rounded-full bg-[#FACC15]/20 dark:bg-fintech-accent/15 blur-3xl mix-blend-screen" />
        </div>

        <div className="relative grid gap-10 lg:grid-cols-[1.35fr_0.65fr] lg:items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/25 dark:border-yellow-400/25 bg-white/15 dark:bg-yellow-400/10 px-4 py-2 text-sm font-medium text-[#FACC15] dark:text-yellow-400 backdrop-blur-sm transition-colors">
              <Sparkles size={13} />
              Start With Real Financial Clarity
            </div>
            <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Build your financial future with confidence.
            </h2>
            <p className="max-w-xl text-lg leading-8 text-[#F0EBFF] dark:text-slate-300 transition-colors">
              Create your free account to track income and expenses, configure monthly budgets, monitor savings goals, and export reports whenever you need them.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link to="/register">
                <MagneticButton
                  id="cta-get-started"
                  type="button"
                  variant="yellow"
                  className="px-8 py-3.5 text-base font-bold"
                >
                  Get Started Free
                  <ArrowRight size={16} />
                </MagneticButton>
              </Link>
              <Link
                to="/login"
                className="text-sm font-medium text-[#F0EBFF] dark:text-slate-300 underline-offset-4 hover:text-white hover:underline transition-colors"
              >
                Already have an account? Sign in
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-4 rounded-[28px] bg-white/10 dark:bg-white/5 px-6 py-7 ring-1 ring-white/20 dark:ring-white/10 backdrop-blur-sm">
            {[
              { label: 'Core Tracking', value: 'Income & Expenses', sub: 'Search, filter & categorize' },
              { label: 'Reports & Export', value: '7 Analytics Views', sub: '5 chart types + CSV & print' },
              { label: 'Budget Alerts', value: '80% / 100% / Over', sub: 'Persistent MongoDB notifications' },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-[20px] bg-white/10 dark:bg-white/5 p-4 ring-1 ring-white/15 dark:ring-white/10"
              >
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#F0EBFF] dark:text-slate-400">{item.label}</p>
                <p className="mt-1.5 text-xl font-bold text-white">{item.value}</p>
                <p className="mt-0.5 text-xs text-[#b2ff05] dark:text-yellow-300 font-semibold">{item.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
