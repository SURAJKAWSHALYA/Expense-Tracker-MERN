import { motion, useReducedMotion } from 'framer-motion';
import { BarChart3, Lightbulb, Target, TrendingUp } from 'lucide-react';
import MotionIllustration from '../ui/MotionIllustration';
import TiltGlassCard from './TiltGlassCard';

const BARS = [
  { label: 'Jul', income: 72, expense: 48 },
  { label: 'Aug', income: 78, expense: 52 },
  { label: 'Sep', income: 85, expense: 44 },
  { label: 'Oct', income: 80, expense: 56 },
  { label: 'Nov', income: 92, expense: 49 },
  { label: 'Dec', income: 98, expense: 42 },
];

export default function CinematicAnalyticsShowcase() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="analytics-showcase"
      className="relative mx-auto w-full max-w-7xl px-5 pb-24 sm:px-8"
    >
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.18 }}
        transition={{ duration: 0.65, ease: 'easeOut' }}
        className="mb-12 text-center"
      >
        <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#6D4AFF] dark:text-yellow-400">
          Interactive Intelligence
        </p>
        <h2 className="mt-3 text-3xl font-black tracking-tight text-[#171326] dark:text-white sm:text-4xl">
          Live charts, budgets &amp; savings velocity
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-base leading-7 text-[#6B667A] dark:text-slate-300">
          Every figure updates straight from your MongoDB ledger—giving you clear cash-flow visibility across Desktop, Tablet, and Mobile.
        </p>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Animated Bar & Cash-Flow Graph Card */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-7"
        >
          <TiltGlassCard className="p-6 sm:p-8 h-full" glowColor="rgba(109, 74, 255, 0.16)">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#6D4AFF] dark:text-yellow-400">
                  <BarChart3 size={14} /> 6-Month Cash-Flow Pulse
                </p>
                <h3 className="mt-1 text-xl font-black text-[#171326] dark:text-white">
                  Income vs. Expenses Visualization
                </h3>
              </div>
              <MotionIllustration
                src="/assets/illustrations/analytics-dashboard.png"
                alt="Analytics dashboard graphic"
                preset="analytics"
                glow="violet"
                className="hidden sm:inline-flex h-16 w-24 shrink-0"
              />
            </div>

            {/* Staggered Scroll-Triggered Bars */}
            <div className="grid grid-cols-6 gap-2.5 sm:gap-4 items-end h-52 rounded-2xl border border-[#E8E5F0] bg-[#F8F7FF] dark:border-white/10 dark:bg-[#0d0714]/75 p-4 pt-6">
              {BARS.map((bar, idx) => (
                <div key={bar.label} className="flex h-full flex-col items-center justify-end gap-2">
                  <div className="flex w-full items-end justify-center gap-1 h-36">
                    <motion.div
                      initial={shouldReduceMotion ? { height: `${bar.income}%` } : { height: 0 }}
                      whileInView={{ height: `${bar.income}%` }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{ duration: 0.7, delay: idx * 0.08, ease: 'easeOut' }}
                      className="w-2.5 sm:w-3.5 rounded-t-lg bg-gradient-to-t from-[#6D4AFF] to-[#8B5CF6] shadow-[0_0_14px_rgba(109,74,255,0.3)]"
                    />
                    <motion.div
                      initial={shouldReduceMotion ? { height: `${bar.expense}%` } : { height: 0 }}
                      whileInView={{ height: `${bar.expense}%` }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{ duration: 0.7, delay: 0.12 + idx * 0.08, ease: 'easeOut' }}
                      className="w-2.5 sm:w-3.5 rounded-t-lg bg-gradient-to-t from-amber-500 to-[#FACC15]"
                    />
                  </div>
                  <span className="text-[11px] font-bold text-[#6B667A] dark:text-slate-400">{bar.label}</span>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#6B667A] dark:text-slate-300">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#6D4AFF] dark:bg-[#8B5CF6]" /> Income
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FACC15]" /> Expenses
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-[#16A34A] dark:text-fintech-accent font-bold">
                <TrendingUp size={13} /> Animated on Scroll
              </span>
            </div>
          </TiltGlassCard>
        </motion.div>

        {/* Right Side Stacked Savings & Insights Cards */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <TiltGlassCard className="p-6" glowColor="rgba(132, 204, 22, 0.18)">
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#16A34A] dark:text-fintech-accent">
                    <Target size={13} /> Savings Velocity
                  </p>
                  <h3 className="text-lg font-black text-[#171326] dark:text-white">Emergency &amp; Goal Progress</h3>
                  <p className="text-xs leading-6 text-[#6B667A] dark:text-slate-300">
                    Fund targets smoothly without creating duplicate expense transactions.
                  </p>
                </div>
                <MotionIllustration
                  src="/assets/illustrations/savings-growth.png"
                  alt="Savings growth visualization"
                  preset="savings"
                  glow="emerald"
                  className="h-20 w-24 shrink-0"
                />
              </div>

              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-[#6B667A] dark:text-slate-300">Goal Attainment</span>
                  <span className="text-[#16A34A] dark:text-fintech-accent">78%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F0EBFF] dark:bg-white/10">
                  <motion.div
                    initial={shouldReduceMotion ? { width: '78%' } : { width: 0 }}
                    whileInView={{ width: '78%' }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.0, ease: 'easeOut', delay: 0.2 }}
                    className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] via-[#8B5CF6] to-[#84CC16] dark:to-fintech-accent"
                  />
                </div>
              </div>
            </TiltGlassCard>
          </motion.div>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <TiltGlassCard className="p-6" glowColor="rgba(250, 204, 21, 0.16)">
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#D97706] dark:text-yellow-400">
                    <Lightbulb size={13} /> Statistical Insights
                  </p>
                  <h3 className="text-lg font-black text-[#171326] dark:text-white">Forecasts &amp; Outlier Alerts</h3>
                  <p className="text-xs leading-6 text-[#6B667A] dark:text-slate-300">
                    Automated budget warning triggers at 80%, 100%, and overspend thresholds.
                  </p>
                </div>
                <MotionIllustration
                  src="/assets/illustrations/financial-insights.png"
                  alt="Financial insights visualization"
                  preset="analytics"
                  glow="amber"
                  className="h-20 w-20 shrink-0"
                />
              </div>
            </TiltGlassCard>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
