import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import PublicPageLayout from '../../components/layout/PublicPageLayout';
import TiltGlassCard from '../../components/landing/TiltGlassCard';
import MagneticButton from '../../components/landing/MagneticButton';
import MotionIllustration from '../../components/ui/MotionIllustration';
import { BRAND } from '../../config/brand';

export default function AboutPage() {
  return (
    <PublicPageLayout>
      <div className="mx-auto max-w-5xl px-5 sm:px-6 space-y-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
        >
          <TiltGlassCard glowColor="rgba(109, 74, 255, 0.16)">
            <div className="p-8 sm:p-12 grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
              <div className="space-y-6">
                <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#6D4AFF] dark:text-yellow-400">
                  About {BRAND.name}
                </p>
                <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-[#171326] dark:text-white">
                  Built for transparent personal finance tracking in Sri Lanka
                </h1>
                <p className="text-base leading-8 text-[#6B667A] dark:text-slate-300">
                  {BRAND.name} is a MERN Stack (MongoDB, Express.js, React, Node.js) application focused on practical everyday money management: recording income and expenses, monitoring category budgets with threshold alerts, tracking savings goals, and exporting accurate CSV or JSON reports.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link to="/features">
                    <MagneticButton type="button" variant="primary" className="px-6 py-2.5 text-sm font-bold">
                      Explore Features
                      <ArrowRight size={15} />
                    </MagneticButton>
                  </Link>
                  <Link to="/pricing">
                    <MagneticButton type="button" variant="glass" className="px-6 py-2.5 text-sm font-bold">
                      View Plans
                    </MagneticButton>
                  </Link>
                </div>
              </div>

              <MotionIllustration
                src="/assets/illustrations/financial-insights.png"
                alt="About CoinKeeper LK"
                preset="analytics"
                glow="violet"
                lazy={false}
                className="mx-auto h-40 w-44 shrink-0"
              />
            </div>
          </TiltGlassCard>
        </motion.div>

        <motion.section
          id="updates"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5 }}
          className="scroll-mt-28"
        >
          <TiltGlassCard glowColor="rgba(250, 204, 21, 0.12)">
            <div className="p-8 sm:p-12 space-y-6">
              <h2 className="text-2xl font-bold text-[#171326] dark:text-white">Recent Platform Updates</h2>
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
            </div>
          </TiltGlassCard>
        </motion.section>
      </div>
    </PublicPageLayout>
  );
}
