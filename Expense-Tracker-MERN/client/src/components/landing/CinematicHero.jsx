import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Lock,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import BrandLogo from '../ui/BrandLogo';
import MotionIllustration from '../ui/MotionIllustration';
import MagneticButton from './MagneticButton';
import TiltGlassCard from './TiltGlassCard';
import { useAuth } from '../../context/AuthContext';

const TICKER_ITEMS = [
  { id: 1, title: 'Salary Credited', meta: 'Income · Just now', amount: '+LKR 85,000', positive: true },
  { id: 2, title: 'Groceries Budget Safe', meta: 'Budget · 68% used', amount: 'LKR 17,000', positive: true },
  { id: 3, title: 'Cloud & Utilities', meta: 'Expense · Paid', amount: '-LKR 3,500', positive: false },
];

/** Isolated ticker keeps interval updates localized without re-rendering Hero layout. */
function LiveTransactionTicker({ reducedMotion }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reducedMotion) return undefined;
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % TICKER_ITEMS.length);
    }, 3400);
    return () => clearInterval(id);
  }, [reducedMotion]);

  const current = TICKER_ITEMS[index];

  return (
    <div className="min-h-[56px]">
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: 0.3 }}
          className="flex items-center justify-between gap-3 rounded-2xl border border-[#E8E5F0] bg-[#F8F7FF]/90 px-4 py-2.5 shadow-sm backdrop-blur-xl dark:border-white/15 dark:bg-[#160d24]/90 dark:shadow-xl"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#F0EBFF] text-[#6D4AFF] dark:bg-fintech-primary/20 dark:text-yellow-400">
              <Bell size={13} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-[#171326] dark:text-white">{current.title}</p>
              <p className="truncate text-[10px] text-[#6B667A] dark:text-slate-400">{current.meta}</p>
            </div>
          </div>
          <span
            className={`shrink-0 text-xs font-black tabular-nums ${
              current.positive
                ? 'text-[#16A34A] dark:text-fintech-accent'
                : 'text-[#D97706] dark:text-yellow-400'
            }`}
          >
            {current.amount}
          </span>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default function CinematicHero() {
  const navigate = useNavigate();
  const { activateDemoMode } = useAuth();
  const [demoLoading, setDemoLoading] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const sectionRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const copyY = useTransform(scrollYProgress, [0, 1], [0, -52]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0.2]);
  const visualY = useTransform(scrollYProgress, [0, 1], [0, 38]);
  const visualScale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);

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
      ref={sectionRef}
      id="home"
      className="relative mx-auto flex w-full max-w-7xl flex-col gap-12 px-5 pb-20 pt-8 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:gap-14 lg:py-20"
    >
      {/* Left Hero Copy + Action CTAs */}
      <motion.div
        style={shouldReduceMotion ? undefined : { y: copyY, opacity: copyOpacity }}
        className="relative z-10 flex max-w-2xl flex-col gap-7"
      >
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-wrap items-center gap-3"
        >
          <BrandLogo variant="compact" size="md" surface="auto" />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E5F0] bg-white px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#6D4AFF] shadow-sm dark:border-yellow-400/25 dark:bg-yellow-400/10 dark:text-yellow-400 backdrop-blur-md">
            <Sparkles size={12} className="text-[#D97706] dark:text-yellow-400" />
            Smart Finance in LKR
          </span>
        </motion.div>

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.08 }}
          className="space-y-5"
        >
          <h1 className="text-4xl font-black tracking-tight text-[#171326] dark:text-white sm:text-5xl lg:text-[3.85rem] leading-[1.06]">
            Take Control of{' '}
            <span className="bg-gradient-to-r from-[#6D4AFF] via-[#8B5CF6] to-[#16A34A] dark:from-[#8B5CF6] dark:via-yellow-400 dark:to-fintech-accent bg-clip-text text-transparent">
              Your Money.
            </span>
          </h1>
          <p className="max-w-xl text-base sm:text-lg leading-7 sm:leading-8 text-[#6B667A] dark:text-slate-300">
            Track expenses, manage budgets, and build smarter financial habits with CoinKeeper LK.
          </p>
        </motion.div>

        {/* Primary & Secondary CTAs + Demo quick link */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.16 }}
          className="flex flex-wrap items-center gap-3.5"
        >
          <Link to="/register" className="w-full sm:w-auto">
            <MagneticButton
              id="hero-get-started"
              variant="primary"
              className="w-full sm:w-auto"
            >
              Get Started
              <ArrowRight size={16} />
            </MagneticButton>
          </Link>

          <Link to="/login" className="w-full sm:w-auto">
            <MagneticButton
              id="hero-sign-in"
              variant="glass"
              className="w-full sm:w-auto"
            >
              <Lock size={15} className="text-[#6D4AFF] dark:text-yellow-400" />
              Sign In
            </MagneticButton>
          </Link>

          <button
            type="button"
            onClick={handleActivateDemo}
            disabled={demoLoading}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-[#84CC16]/50 bg-[#ECFCCB]/75 px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-[#16A34A] transition hover:bg-[#ECFCCB] dark:border-fintech-accent/35 dark:bg-fintech-accent/10 dark:text-fintech-accent dark:hover:bg-fintech-accent/20 disabled:opacity-55"
          >
            <Sparkles size={14} className="text-[#16A34A] dark:text-fintech-accent" />
            {demoLoading ? 'Activating...' : 'Instant Demo Mode'}
          </button>
        </motion.div>

        {/* Key Metric Highlights */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.24 }}
          className="grid grid-cols-3 gap-3 pt-2 max-w-lg"
        >
          {[
            { label: 'Currency', value: 'LKR First', tone: 'text-[#6D4AFF] dark:text-yellow-400' },
            { label: 'Reports', value: '7 Analytics', tone: 'text-[#16A34A] dark:text-fintech-accent' },
            { label: 'Alerts', value: '80% / 100%', tone: 'text-[#D97706] dark:text-purple-300' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#E8E5F0] bg-white/90 px-3.5 py-2.5 shadow-sm dark:border-white/10 dark:bg-white/[0.04] backdrop-blur-md"
            >
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#9691A3] dark:text-slate-400">
                {stat.label}
              </p>
              <p className={`mt-0.5 text-sm font-black ${stat.tone}`}>{stat.value}</p>
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* Right Animated 3D Financial Visualization Stage */}
      <motion.div
        style={shouldReduceMotion ? undefined : { y: visualY, scale: visualScale }}
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.85, delay: 0.15 }}
        className="relative z-10 mx-auto w-full max-w-[520px] pt-2"
      >
        {/* Soft Purple + Yellow Backlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(circle,rgba(109,74,255,0.22)_0%,rgba(250,204,21,0.12)_50%,transparent_72%)] blur-3xl"
        />

        {/* Rotating Financial Analytics Rings */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden sm:flex items-center justify-center"
        >
          <motion.svg
            viewBox="0 0 420 420"
            className="h-[400px] w-[400px] opacity-80"
            animate={shouldReduceMotion ? undefined : { rotate: 360 }}
            transition={{ duration: 46, repeat: Infinity, ease: 'linear' }}
          >
            <circle
              cx="210"
              cy="210"
              r="196"
              fill="none"
              stroke="rgba(139, 92, 246, 0.28)"
              strokeWidth="1.2"
              strokeDasharray="10 14"
            />
            <circle cx="210" cy="14" r="4" fill="#8B5CF6" />
            <circle cx="406" cy="210" r="3.5" fill="#FACC15" />
          </motion.svg>

          <motion.svg
            viewBox="0 0 360 360"
            className="absolute h-[330px] w-[330px] opacity-65"
            animate={shouldReduceMotion ? undefined : { rotate: -360 }}
            transition={{ duration: 34, repeat: Infinity, ease: 'linear' }}
          >
            <circle
              cx="180"
              cy="180"
              r="164"
              fill="none"
              stroke="rgba(250, 204, 21, 0.28)"
              strokeWidth="1"
              strokeDasharray="4 10"
            />
          </motion.svg>
        </div>

        {/* Floating Currency Symbols */}
        {!shouldReduceMotion && (
          <>
            <motion.span
              aria-hidden="true"
              animate={{ y: [-6, 6, -6] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden sm:flex absolute -left-3 top-14 z-30 h-10 w-10 items-center justify-center rounded-2xl border border-[#E8E5F0] bg-white/95 text-xs font-black text-[#6D4AFF] shadow-lg dark:border-fintech-primary/40 dark:bg-[#160d24]/95 dark:text-yellow-400 backdrop-blur-md"
            >
              රු
            </motion.span>
            <motion.span
              aria-hidden="true"
              animate={{ y: [6, -6, 6] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }}
              className="hidden sm:flex absolute right-4 -top-3 z-30 h-9 w-9 items-center justify-center rounded-2xl border border-[#E8E5F0] bg-white/95 text-xs font-black text-[#16A34A] shadow-lg dark:border-fintech-accent/40 dark:bg-[#160d24]/95 dark:text-fintech-accent backdrop-blur-md"
            >
              $
            </motion.span>
          </>
        )}

        {/* Central Glassmorphic Balance Stage */}
        <TiltGlassCard className="p-5 sm:p-6" glowColor="rgba(139, 92, 246, 0.18)">
          <div className="space-y-5">
            {/* Balance Header + 3D Wallet */}
            <div className="flex items-center justify-between gap-3 border-b border-[#E8E5F0] dark:border-white/10 pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#6D4AFF] dark:text-yellow-400">
                  <TrendingUp size={12} /> Glowing Balance Overview
                </span>
                <p className="mt-1.5 text-2xl sm:text-3xl font-black tracking-tight text-[#171326] dark:text-white tabular-nums">
                  LKR 142,850<span className="text-base font-bold text-[#9691A3] dark:text-slate-400">.00</span>
                </p>
                <p className="mt-1 text-xs font-semibold text-[#16A34A] dark:text-fintech-accent">
                  +24.8% net savings trajectory
                </p>
              </div>
              <MotionIllustration
                src="/assets/illustrations/dashboard-wallet.png"
                alt="3D CoinKeeper wallet overview"
                preset="wallet"
                glow="violet"
                lazy={false}
                className="h-20 w-28 sm:h-24 sm:w-32 shrink-0"
              />
            </div>

            {/* Income & Expense Animated Indicators */}
            <div className="grid grid-cols-2 gap-3">
              <motion.div
                whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                className="rounded-2xl border border-[#84CC16]/30 bg-[#ECFCCB]/50 p-3.5 dark:border-fintech-accent/25 dark:bg-fintech-accent/[0.08]"
              >
                <div className="flex items-center justify-between text-[11px] font-bold text-[#16A34A] dark:text-fintech-accent">
                  <span>INCOME</span>
                  <ArrowUpRight size={14} />
                </div>
                <p className="mt-1 text-lg font-black text-[#171326] dark:text-white tabular-nums">+85,000</p>
                <p className="text-[10px] text-[#6B667A] dark:text-slate-300">Salary &amp; Freelance</p>
              </motion.div>

              <motion.div
                whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                className="rounded-2xl border border-[#E8E5F0] bg-[#F8F7FF] p-3.5 dark:border-yellow-400/20 dark:bg-yellow-400/[0.07]"
              >
                <div className="flex items-center justify-between text-[11px] font-bold text-[#6D4AFF] dark:text-yellow-400">
                  <span>EXPENSES</span>
                  <ArrowDownRight size={14} />
                </div>
                <p className="mt-1 text-lg font-black text-[#171326] dark:text-white tabular-nums">-32,450</p>
                <p className="text-[10px] text-[#6B667A] dark:text-slate-300">Within Budget Limit</p>
              </motion.div>
            </div>

            {/* Animated Cash-Flow Curve SVG */}
            <div className="rounded-2xl border border-[#E8E5F0] bg-[#F8F7FF]/80 p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#6B667A] dark:text-slate-400 mb-2">
                <span>Monthly Momentum</span>
                <span className="text-[#16A34A] dark:text-fintech-accent">Optimal Pace</span>
              </div>
              <svg viewBox="0 0 320 56" className="h-12 w-full overflow-visible" aria-hidden="true">
                <defs>
                  <linearGradient id="heroCurveLine" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#6D4AFF" />
                    <stop offset="55%" stopColor="#8B5CF6" />
                    <stop offset="100%" stopColor="#FACC15" />
                  </linearGradient>
                </defs>
                <motion.path
                  d="M 4 46 C 46 38, 66 18, 108 26 C 148 34, 178 12, 218 18 C 258 24, 282 8, 316 6"
                  fill="none"
                  stroke="url(#heroCurveLine)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.5, ease: 'easeOut', delay: 0.25 }}
                />
              </svg>
            </div>

            {/* Animated Transaction Notification Pill */}
            <LiveTransactionTicker reducedMotion={shouldReduceMotion} />
          </div>
        </TiltGlassCard>
      </motion.div>
    </section>
  );
}
