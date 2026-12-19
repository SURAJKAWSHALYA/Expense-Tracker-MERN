import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BarChart3, PieChart, Sparkles, Target, Wallet } from 'lucide-react';
import Button from '../ui/Button';
import BrandLogo from '../ui/BrandLogo';
import { useAuth } from '../../context/AuthContext';

export default function Hero() {
  const navigate = useNavigate();
  const { activateDemoMode } = useAuth();
  const [demoLoading, setDemoLoading] = useState(false);

  const handleActivateDemo = async () => {
    if (demoLoading) return;
    setDemoLoading(true);
    try {
      await activateDemoMode();
      navigate('/dashboard');
    } catch {
      navigate('/login');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <section
      id="home"
      className="relative mx-auto flex w-full max-w-7xl flex-col gap-14 px-6 pb-24 pt-10 md:px-8 lg:flex-row lg:items-center lg:justify-between lg:gap-16 lg:py-24"
    >
      {/* Left copy */}
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="flex max-w-2xl flex-col gap-7 relative z-10"
      >
        <div className="mb-1">
          <BrandLogo variant="compact" size="lg" surface="auto" showTagline />
        </div>

        <div className="space-y-5">
          <h1 className="max-w-[16ch] text-4xl font-bold tracking-tight text-[#171326] dark:text-white sm:text-5xl lg:text-[3.75rem] leading-[1.1] transition-colors">
            Take Control of Your Money.{' '}
            <span className="bg-gradient-to-r from-[#6D4AFF] to-[#8B5CF6] dark:from-yellow-400 dark:to-lime-400 bg-clip-text text-transparent">
              Build Your Financial Future.
            </span>
          </h1>
          <p className="max-w-xl text-lg leading-8 text-[#6B667A] dark:text-slate-300 transition-colors">
            Track your income, manage expenses, understand your spending habits and make smarter financial decisions with CoinKeeper LK.
          </p>
        </div>

        {/* CTAs */}
        <div className="flex flex-wrap items-center gap-3.5 mt-1">
          <Link to="/register" className="rounded-full w-full sm:w-auto">
            <Button type="button" id="hero-get-started" className="w-full sm:w-auto gap-2">
              Get Started Free
              <ArrowRight size={16} />
            </Button>
          </Link>

          <Link
            to="/features"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold border border-[#E8E5F0] bg-white hover:bg-[#F8F7FF] text-[#171326] dark:border-white/15 dark:bg-white/5 dark:hover:bg-white/10 dark:text-white transition-all shadow-sm"
          >
            Explore Features
          </Link>

          <button
            type="button"
            onClick={handleActivateDemo}
            disabled={demoLoading}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold border border-[#6D4AFF]/30 bg-[#F0EBFF]/70 hover:bg-[#F0EBFF] text-[#6D4AFF] dark:border-fintech-accent/40 dark:bg-fintech-accent/10 dark:hover:bg-fintech-accent/20 dark:text-fintech-accent transition-all disabled:opacity-60"
          >
            <Sparkles size={16} />
            {demoLoading ? 'Activating Demo...' : 'Try Demo Account'}
          </button>
        </div>
      </motion.div>

      {/* Right side - Interactive Dashboard Preview Illustration */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.15 }}
        className="relative mx-auto w-full max-w-md lg:max-w-[500px] z-10"
      >
        <div className="pointer-events-none absolute -inset-6 rounded-full bg-gradient-to-tr from-[#6D4AFF]/15 via-[#8B5CF6]/10 to-[#FACC15]/15 blur-3xl dark:from-fuchsia-600/20 dark:to-lime-400/15" />

        <div className="relative rounded-[28px] border border-[#E8E5F0] dark:border-white/10 bg-white/95 dark:bg-fintech-card/90 p-6 shadow-[0_24px_60px_rgba(23,19,38,0.1)] dark:shadow-2xl backdrop-blur-xl space-y-5">
          <div className="flex items-center justify-between border-b border-[#E8E5F0] dark:border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[#F0EBFF] text-[#6D4AFF] dark:bg-fintech-primary/20 dark:text-fintech-accent">
                <Wallet size={20} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#6B667A] dark:text-fintech-muted">
                  Dashboard Preview
                </p>
                <p className="text-sm font-bold text-[#171326] dark:text-white">
                  Sri Lankan Rupee (LKR) Workspace
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#ECFCCB] text-[#16A34A] dark:bg-fintech-accent/20 dark:text-fintech-accent">
              Live App
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[#F8F7FF] dark:bg-white/[0.04] border border-[#E8E5F0] dark:border-white/5 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B667A] dark:text-fintech-muted">
                Income &amp; Expenses
              </p>
              <p className="mt-2 text-lg font-black text-[#171326] dark:text-white">Full CRUD</p>
              <p className="text-xs text-[#16A34A] dark:text-fintech-accent font-semibold mt-0.5">
                Categories, search &amp; filters
              </p>
            </div>
            <div className="rounded-2xl bg-[#F8F7FF] dark:bg-white/[0.04] border border-[#E8E5F0] dark:border-white/5 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B667A] dark:text-fintech-muted">
                Budget Alerts
              </p>
              <p className="mt-2 text-lg font-black text-[#171326] dark:text-white">4 Status Tiers</p>
              <p className="text-xs text-[#D97706] dark:text-yellow-400 font-semibold mt-0.5">
                80%, 100% &amp; exceeded alerts
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F5F6FA] dark:bg-white/[0.03] border border-[#E8E5F0] dark:border-white/5 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="flex items-center gap-2 text-[#171326] dark:text-white">
                <Target size={15} className="text-[#6D4AFF] dark:text-fintech-accent" />
                Savings Goal Tracking
              </span>
              <span className="text-[#6D4AFF] dark:text-fintech-accent">Progress &amp; Targets</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#E8E5F0] dark:bg-white/10 overflow-hidden">
              <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-[#6D4AFF] to-[#84CC16]" />
            </div>
            <div className="flex items-center justify-between pt-1 text-[11px] text-[#6B667A] dark:text-fintech-muted">
              <span className="flex items-center gap-1.5">
                <BarChart3 size={13} /> Bar, Line &amp; Area Charts
              </span>
              <span className="flex items-center gap-1.5">
                <PieChart size={13} /> CSV &amp; Printable Reports
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
