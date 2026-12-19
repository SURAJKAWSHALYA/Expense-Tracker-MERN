import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CreditCard,
  Moon,
  PieChart,
  ShieldCheck,
  Sparkles,
  Sun,
  Wallet,
} from 'lucide-react';
import BrandLogo from '../components/ui/BrandLogo';
import Button from '../components/ui/Button';
import MotionIllustration from '../components/ui/MotionIllustration';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { BRAND } from '../config/brand';

const CELEBRATION_DOTS = [
  { id: 1, left: '16%', top: '20%', size: 8, color: 'bg-yellow-400', delay: 0.1 },
  { id: 2, left: '82%', top: '18%', size: 7, color: 'bg-cyan-400', delay: 0.35 },
  { id: 3, left: '24%', top: '78%', size: 6, color: 'bg-lime-400', delay: 0.6 },
  { id: 4, left: '78%', top: '74%', size: 8, color: 'bg-violet-400', delay: 0.45 },
  { id: 5, left: '10%', top: '52%', size: 5, color: 'bg-cyan-300', delay: 0.8 },
  { id: 6, left: '90%', top: '48%', size: 6, color: 'bg-amber-300', delay: 0.25 },
];

export default function Welcome() {
  const { user, subscription } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const fullName = location.state?.userName || user.fullName || user.name || 'Friend';
  const firstName = String(fullName).trim().split(/\s+/)[0] || 'Friend';
  const currency = user.currency || 'LKR';

  const planIntent = location.state?.planIntent || user.planIntent || { planId: 'free' };
  const hasPendingPaidCheckout =
    planIntent?.planId &&
    planIntent.planId !== 'free' &&
    subscription?.planId !== planIntent.planId;

  const checkoutTarget = hasPendingPaidCheckout
    ? `/billing?checkout=${encodeURIComponent(planIntent.planId)}&cycle=${encodeURIComponent(planIntent.billingCycle || 'monthly')}&mode=${encodeURIComponent(planIntent.paymentMode || 'one_time')}`
    : '/dashboard';

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#F5F6FA] text-[#171326] transition-colors duration-300 dark:bg-[#050714] dark:text-white">
      {/* Ambient Animated Background */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <motion.div
          animate={shouldReduceMotion ? undefined : { scale: [1, 1.12, 1], opacity: [0.45, 0.7, 0.45] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -left-24 -top-24 h-[460px] w-[460px] rounded-full bg-[#6D4AFF]/20 blur-[120px] dark:bg-violet-600/25"
        />
        <motion.div
          animate={shouldReduceMotion ? undefined : { scale: [1.05, 0.95, 1.05], opacity: [0.4, 0.65, 0.4] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
          className="absolute -bottom-24 -right-24 h-[460px] w-[460px] rounded-full bg-cyan-400/20 blur-[120px] dark:bg-cyan-500/15"
        />
        <div className="absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-lime-400/15 blur-[110px]" />

        {!shouldReduceMotion &&
          CELEBRATION_DOTS.map((dot) => (
            <motion.span
              key={dot.id}
              initial={{ opacity: 0, scale: 0 }}
              animate={{
                opacity: [0.2, 0.9, 0.2],
                y: [-10, 12, -10],
                scale: [0.9, 1.2, 0.9],
              }}
              transition={{
                duration: 4.5 + dot.delay,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: dot.delay,
              }}
              style={{ left: dot.left, top: dot.top, width: dot.size, height: dot.size }}
              className={`absolute rounded-full ${dot.color} opacity-70 blur-[0.5px]`}
            />
          ))}
      </div>

      {/* Top Header */}
      <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between px-4 pt-5 sm:px-8 sm:pt-7">
        <Link to="/dashboard" className="inline-flex items-center hover:opacity-90 transition-opacity">
          <BrandLogo variant="compact" size="md" surface="auto" showTagline />
        </Link>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E8E5F0] bg-white/80 text-[#6B667A] backdrop-blur-md transition hover:border-[#6D4AFF]/40 hover:text-[#6D4AFF] dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-yellow-400"
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </header>

      {/* Main Centered Onboarding Card */}
      <main className="relative z-10 mx-auto flex min-h-[calc(100vh-88px)] max-w-4xl items-center justify-center px-4 py-10 sm:px-8">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="w-full rounded-[32px] border border-[#E8E5F0] bg-white/90 p-7 text-center shadow-2xl shadow-[#6D4AFF]/10 backdrop-blur-2xl sm:p-11 dark:border-white/10 dark:bg-[#0D0A21]/85 dark:shadow-[0_30px_90px_rgba(0,0,0,0.65)]"
        >
          {/* Layered 3D Celebration & Gift Illustrations + Animated SVG Checkmark */}
          <div className="mx-auto mb-5 flex flex-wrap items-center justify-center gap-4 sm:gap-6">
            <MotionIllustration
              src="/assets/illustrations/welcome-gift.png"
              alt="Welcome starter gift"
              preset="coin"
              glow="amber"
              lazy={false}
              className="hidden sm:inline-flex h-24 w-24 md:h-28 md:w-28"
            />

            <motion.div
              initial={shouldReduceMotion ? false : { scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 16 }}
              className="relative flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full bg-gradient-to-br from-[#6D4AFF]/15 via-cyan-400/15 to-[#84CC16]/20 ring-1 ring-[#6D4AFF]/25 dark:ring-lime-400/35"
            >
              <svg className="h-12 w-12 sm:h-14 sm:w-14" viewBox="0 0 56 56" fill="none" aria-hidden="true">
                <motion.circle
                  cx="28"
                  cy="28"
                  r="24"
                  stroke="url(#welcomeRing)"
                  strokeWidth="3"
                  initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.75, ease: 'easeOut' }}
                />
                <motion.path
                  d="M17.5 28.5L24.5 35.5L39 20.5"
                  stroke="#16A34A"
                  className="dark:stroke-lime-400"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.45, delay: 0.4, ease: 'easeOut' }}
                />
                <defs>
                  <linearGradient id="welcomeRing" x1="0" y1="0" x2="56" y2="56" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#6D4AFF" />
                    <stop offset="0.5" stopColor="#06B6D4" />
                    <stop offset="1" stopColor="#84CC16" />
                  </linearGradient>
                </defs>
              </svg>
            </motion.div>

            <MotionIllustration
              src="/assets/illustrations/welcome-celebration.png"
              alt="Welcome celebration illustration"
              preset="welcome"
              glow="violet"
              lazy={false}
              delay={0.12}
              className="h-28 w-44 sm:h-32 sm:w-48"
            />
          </div>

          {/* Personalized Pill */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#6D4AFF]/20 bg-[#F8F7FF] px-4 py-1.5 text-xs font-bold text-[#6D4AFF] dark:border-yellow-400/25 dark:bg-white/5 dark:text-yellow-400"
          >
            <Sparkles size={13} />
            Hey {firstName}, your verified account is ready
          </motion.div>

          {/* Main Heading & Supporting Copy */}
          <motion.h1
            initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.22 }}
            className="text-3xl sm:text-4xl font-black tracking-tight text-[#171326] dark:text-white"
          >
            Welcome to {BRAND.name}!
          </motion.h1>

          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mx-auto mt-3 max-w-xl text-sm sm:text-base text-[#6B667A] dark:text-slate-300 leading-relaxed"
          >
            Your journey towards smarter money management starts here.
          </motion.p>

          {/* Floating Fintech Readiness Cards */}
          <div className="mt-8 grid gap-3.5 sm:grid-cols-3 text-left">
            {[
              {
                icon: Wallet,
                label: 'Primary Currency',
                value: `${currency} Workspace`,
                sub: 'Change anytime in Settings',
                tint: 'bg-[#F0EBFF] text-[#6D4AFF] dark:bg-violet-500/20 dark:text-violet-300',
              },
              {
                icon: CreditCard,
                label: 'Starting Plan',
                value: subscription?.planName || 'Free Plan',
                sub: hasPendingPaidCheckout
                  ? `Checkout queued (${planIntent.planId.toUpperCase()})`
                  : 'Budgets, goals & analytics active',
                tint: 'bg-[#FEF9C3] text-amber-700 dark:bg-yellow-400/15 dark:text-yellow-300',
              },
              {
                icon: PieChart,
                label: 'Security & Privacy',
                value: 'Verified Session',
                sub: 'Isolated MongoDB records',
                tint: 'bg-[#F0FDF4] text-[#16A34A] dark:bg-lime-400/15 dark:text-lime-300',
              },
            ].map((card, idx) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.label}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.36 + idx * 0.1 }}
                  whileHover={shouldReduceMotion ? undefined : { y: -3 }}
                  className="rounded-2xl border border-[#E8E5F0] bg-[#F8F7FF]/80 p-4 dark:border-white/10 dark:bg-white/[0.04]"
                >
                  <div className={`mb-2.5 inline-flex h-9 w-9 items-center justify-center rounded-xl ${card.tint}`}>
                    <Icon size={17} />
                  </div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B667A] dark:text-slate-400">
                    {card.label}
                  </p>
                  <p className="mt-0.5 text-sm font-black text-[#171326] dark:text-white">{card.value}</p>
                  <p className="mt-0.5 text-[11px] text-[#6B667A] dark:text-slate-400">{card.sub}</p>
                </motion.div>
              );
            })}
          </div>

          {/* Primary Get Started Action */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65 }}
            className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3"
          >
            <Button
              type="button"
              variant="primary"
              className="w-full sm:w-auto px-8 py-3.5"
              onClick={() => navigate(checkoutTarget, { replace: true })}
            >
              {hasPendingPaidCheckout
                ? `Continue to ${planIntent.planId.toUpperCase()} Checkout`
                : 'Get Started'}
              <ArrowRight size={17} />
            </Button>

            {hasPendingPaidCheckout && (
              <Button
                type="button"
                variant="secondary"
                className="w-full sm:w-auto px-6 py-3.5"
                onClick={() => navigate('/dashboard', { replace: true })}
              >
                Explore Free Dashboard First
              </Button>
            )}
          </motion.div>

          <p className="mt-5 inline-flex items-center gap-1.5 text-xs text-[#9691A3] dark:text-slate-500">
            <ShieldCheck size={14} className="text-[#16A34A] dark:text-lime-400" />
            Protected by {BRAND.name} verified session security
          </p>
        </motion.div>
      </main>
    </div>
  );
}
