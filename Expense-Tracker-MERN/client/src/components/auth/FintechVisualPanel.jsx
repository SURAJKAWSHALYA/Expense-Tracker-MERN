import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Coins,
  KeyRound,
  Lock,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { BRAND } from '../../config/brand';

const CHART_BARS = [42, 68, 54, 84, 62, 94];

const PARTICLES = [
  { id: 1, left: '12%', top: '18%', size: 5, delay: 0, duration: 5.5, color: 'bg-cyan-400/60' },
  { id: 2, left: '84%', top: '22%', size: 6, delay: 1.1, duration: 6.4, color: 'bg-yellow-400/70' },
  { id: 3, left: '72%', top: '76%', size: 4, delay: 0.6, duration: 5.8, color: 'bg-lime-400/70' },
  { id: 4, left: '22%', top: '82%', size: 5, delay: 1.8, duration: 6.8, color: 'bg-violet-400/70' },
  { id: 5, left: '52%', top: '12%', size: 4, delay: 2.2, duration: 5.2, color: 'bg-cyan-300/60' },
];

export default function FintechVisualPanel({ variant = 'login' }) {
  const shouldReduceMotion = useReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 75, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 75, damping: 20 });

  const layerSlowX = useTransform(smoothX, [-1, 1], [-10, 10]);
  const layerSlowY = useTransform(smoothY, [-1, 1], [-10, 10]);
  const layerFastX = useTransform(smoothX, [-1, 1], [14, -14]);
  const layerFastY = useTransform(smoothY, [-1, 1], [14, -14]);

  const handleMouseMove = (e) => {
    if (shouldReduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const floatLoop = (duration, yRange = 10, delay = 0) =>
    shouldReduceMotion
      ? {}
      : {
          y: [-yRange / 2, yRange / 2, -yRange / 2],
          transition: { duration, repeat: Infinity, ease: 'easeInOut', delay },
        };

  const heroCopy = {
    login: {
      eyebrow: 'Real-Time Personal Finance',
      title: 'Every rupee tracked with clarity.',
      desc: 'Monitor cash flow, category budgets, and savings milestones in one encrypted workspace.',
    },
    register: {
      eyebrow: 'Smart Financial Onboarding',
      title: 'Start smarter money habits today.',
      desc: 'Choose your plan, track Sri Lankan Rupee spending, and turn monthly goals into reality.',
    },
    recovery: {
      eyebrow: 'Cryptographic Account Protection',
      title: 'Single-use recovery, locked down.',
      desc: 'Reset tokens are SHA-256 hashed, expire in 15 minutes, and invalidate immediately after use.',
    },
    verify: {
      eyebrow: 'Verified Workspace Activation',
      title: 'One step away from your dashboard.',
      desc: 'Email verification protects your personal ledger before unlocking your CoinKeeper LK session.',
    },
  }[variant] || {
    eyebrow: 'Real-Time Personal Finance',
    title: 'Every rupee tracked with clarity.',
    desc: 'Monitor cash flow, category budgets, and savings milestones in one encrypted workspace.',
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[2rem] border border-[#E2DCF5] bg-gradient-to-br from-[#EFEAFF] via-[#F7F5FF] to-[#ECFEFF] p-8 xl:p-10 text-[#171326] shadow-xl shadow-[#6D4AFF]/10 dark:border-white/10 dark:from-[#07091B] dark:via-[#120D2D] dark:to-[#191042] dark:text-white dark:shadow-[0_30px_90px_rgba(0,0,0,0.65)]"
    >
      {/* Subtle Architectural Grid Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35] dark:opacity-[0.16]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(109,74,255,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(109,74,255,0.14) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Animated Gradient Orbs */}
      <motion.div
        aria-hidden="true"
        animate={shouldReduceMotion ? undefined : { scale: [1, 1.12, 1], opacity: [0.5, 0.75, 0.5] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -left-20 -top-20 h-80 w-80 rounded-full bg-[#6D4AFF]/25 blur-[90px] dark:bg-violet-600/30"
      />
      <motion.div
        aria-hidden="true"
        animate={shouldReduceMotion ? undefined : { scale: [1.05, 0.94, 1.05], opacity: [0.45, 0.7, 0.45] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
        className="pointer-events-none absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-cyan-400/25 blur-[95px] dark:bg-cyan-500/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-yellow-400/15 blur-[85px] dark:bg-yellow-400/10"
      />

      {/* Subtle Glowing Particles */}
      {!shouldReduceMotion &&
        PARTICLES.map((p) => (
          <motion.span
            key={p.id}
            aria-hidden="true"
            animate={{ y: [-8, 10, -8], opacity: [0.25, 0.85, 0.25] }}
            transition={{ duration: p.duration, repeat: Infinity, ease: 'easeInOut', delay: p.delay }}
            style={{ left: p.left, top: p.top, width: p.size, height: p.size }}
            className={`pointer-events-none absolute rounded-full ${p.color} blur-[0.5px]`}
          />
        ))}

      {/* Top Tagline */}
      <div className="relative z-10 space-y-2 max-w-md">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6D4AFF]/20 bg-white/75 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#6D4AFF] backdrop-blur-md dark:border-cyan-400/25 dark:bg-white/5 dark:text-cyan-300">
          <Sparkles size={12} />
          {heroCopy.eyebrow}
        </span>
        <h1 className="text-2xl xl:text-3xl font-black tracking-tight leading-tight">
          {heroCopy.title}
        </h1>
        <p className="text-xs xl:text-sm text-[#6B667A] dark:text-slate-300 leading-relaxed">
          {heroCopy.desc}
        </p>
      </div>

      {/* Layered Floating Fintech Stage */}
      <div className="relative z-10 my-6 flex flex-1 items-center justify-center">
        <div className="relative w-full max-w-[440px] py-6">
          {/* Floating Gold Coin Element */}
          <motion.div
            style={shouldReduceMotion ? undefined : { x: layerFastX, y: layerFastY }}
            animate={floatLoop(5.4, 12, 0.4)}
            className="absolute -right-2 -top-2 z-30 flex items-center gap-2 rounded-2xl border border-yellow-400/50 bg-gradient-to-br from-[#FACC15] to-amber-500 px-3.5 py-2 text-[#171326] shadow-lg shadow-amber-500/25"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#171326]/10">
              <Coins size={15} />
            </div>
            <div className="leading-tight">
              <p className="text-[10px] font-extrabold uppercase tracking-wider opacity-80">Savings Goal</p>
              <p className="text-xs font-black">+LKR 45,000</p>
            </div>
          </motion.div>

          {/* Floating Expense / Budget Alert Card */}
          <motion.div
            style={shouldReduceMotion ? undefined : { x: layerSlowX, y: layerSlowY }}
            animate={floatLoop(6.2, 10, 1.2)}
            className="absolute -left-3 top-14 z-30 w-52 rounded-2xl border border-white/80 bg-white/85 p-3.5 shadow-xl shadow-[#6D4AFF]/10 backdrop-blur-xl dark:border-white/15 dark:bg-[#141132]/85 dark:shadow-black/50"
          >
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="flex items-center gap-1.5 text-[#171326] dark:text-white">
                <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-[#6D4AFF]/15 text-[#6D4AFF] dark:bg-violet-500/25 dark:text-violet-300">
                  <Wallet size={12} />
                </span>
                {variant === 'recovery' ? 'Reset Token' : 'Groceries Budget'}
              </span>
              <span className="text-[#16A34A] dark:text-lime-400">
                {variant === 'recovery' ? 'SHA-256' : '68%'}
              </span>
            </div>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E8E5F0] dark:bg-white/10">
              <motion.div
                initial={shouldReduceMotion ? { width: '68%' } : { width: 0 }}
                animate={{ width: variant === 'recovery' ? '100%' : '68%' }}
                transition={{ duration: 1.1, ease: 'easeOut', delay: 0.25 }}
                className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] via-cyan-400 to-[#84CC16]"
              />
            </div>
            <p className="mt-1.5 text-[10px] text-[#6B667A] dark:text-slate-400">
              {variant === 'recovery' ? 'Expires in 15 mins · 1-time use' : 'LKR 17,000 of 25,000 spent'}
            </p>
          </motion.div>

          {/* Main Central Glassmorphic Dashboard Card */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="relative z-20 mx-auto mt-10 w-[90%] rounded-3xl border border-white/90 bg-white/80 p-5 shadow-2xl shadow-[#171326]/10 backdrop-blur-2xl dark:border-white/15 dark:bg-[#110D29]/85 dark:shadow-[0_25px_70px_rgba(0,0,0,0.6)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B667A] dark:text-slate-400">
                  {variant === 'register'
                    ? 'Workspace Preview'
                    : variant === 'recovery' || variant === 'verify'
                      ? 'Security Status'
                      : 'Monthly Net Cash Flow'}
                </p>
                <p className="mt-1 text-2xl font-black tracking-tight tabular-nums text-[#171326] dark:text-white">
                  {variant === 'recovery'
                    ? 'Protected Session'
                    : variant === 'verify'
                      ? 'Verification Ready'
                      : 'LKR 142,800'}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F0FDF4] px-2.5 py-1 text-[11px] font-bold text-[#16A34A] dark:bg-lime-400/15 dark:text-lime-300">
                {variant === 'recovery' || variant === 'verify' ? (
                  <ShieldCheck size={13} />
                ) : (
                  <TrendingUp size={13} />
                )}
                {variant === 'recovery' ? 'Encrypted' : variant === 'verify' ? '2FA Email' : '+24.8%'}
              </span>
            </div>

            {/* Variant-Specific Center Visual */}
            {variant === 'register' ? (
              <div className="mt-4 space-y-2.5">
                {[
                  { step: '01', label: 'Create secure account & consent', done: true },
                  { step: '02', label: 'Pick Free, Pro, or Premium plan', done: true },
                  { step: '03', label: 'Unlock analytics, budgets & goals', done: false },
                ].map((row, idx) => (
                  <motion.div
                    key={row.step}
                    initial={shouldReduceMotion ? false : { opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.25 + idx * 0.12 }}
                    className="flex items-center justify-between rounded-xl border border-[#E8E5F0] bg-[#F8F7FF]/80 px-3 py-2 text-xs dark:border-white/10 dark:bg-white/[0.04]"
                  >
                    <span className="flex items-center gap-2.5 font-semibold">
                      <span className="text-[10px] font-black text-[#6D4AFF] dark:text-yellow-400">
                        {row.step}
                      </span>
                      <span className="text-[#171326] dark:text-slate-200">{row.label}</span>
                    </span>
                    <CheckCircle2
                      size={14}
                      className={row.done ? 'text-[#16A34A] dark:text-lime-400' : 'text-[#9691A3]'}
                    />
                  </motion.div>
                ))}
              </div>
            ) : variant === 'recovery' || variant === 'verify' ? (
              <div className="mt-4 flex items-center gap-4 rounded-2xl border border-[#E8E5F0] bg-[#F8F7FF]/80 p-3.5 dark:border-white/10 dark:bg-white/[0.04]">
                <motion.div
                  animate={shouldReduceMotion ? undefined : { rotate: [0, 6, -6, 0] }}
                  transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6D4AFF] to-cyan-500 text-white shadow-lg shadow-[#6D4AFF]/30"
                >
                  {variant === 'recovery' ? <KeyRound size={22} /> : <Lock size={22} />}
                </motion.div>
                <div className="space-y-1 text-xs">
                  <p className="font-bold text-[#171326] dark:text-white">
                    {variant === 'recovery' ? 'Zero Token Logging Policy' : '6-Digit Expiring Verification'}
                  </p>
                  <p className="text-[11px] text-[#6B667A] dark:text-slate-400">
                    {variant === 'recovery'
                      ? 'Rate-limited recovery protects against brute-force attempts.'
                      : 'Activates your verified workspace cleanly.'}
                  </p>
                </div>
              </div>
            ) : (
              /* Animated Mini Bar & Sparkline Chart for Login */
              <div className="mt-4 space-y-3">
                <div className="flex h-24 items-end justify-between gap-2 rounded-2xl border border-[#E8E5F0]/80 bg-[#F8F7FF]/70 px-3.5 pb-2.5 pt-4 dark:border-white/10 dark:bg-white/[0.03]">
                  {CHART_BARS.map((height, idx) => (
                    <div key={idx} className="flex flex-1 flex-col items-center gap-1.5 h-full justify-end">
                      <motion.div
                        initial={shouldReduceMotion ? { height: `${height}%` } : { height: '14%' }}
                        animate={
                          shouldReduceMotion
                            ? { height: `${height}%` }
                            : { height: [`${height}%`, `${Math.min(100, height + 7)}%`, `${height}%`] }
                        }
                        transition={{
                          duration: 3.4 + idx * 0.3,
                          repeat: Infinity,
                          ease: 'easeInOut',
                          delay: idx * 0.15,
                        }}
                        className={`w-full rounded-t-lg ${
                          idx === CHART_BARS.length - 1
                            ? 'bg-gradient-to-t from-[#6D4AFF] to-cyan-400 dark:from-violet-500 dark:to-cyan-300'
                            : 'bg-[#6D4AFF]/30 dark:bg-violet-400/35'
                        }`}
                      />
                    </div>
                  ))}
                </div>

                {/* Animated Sparkline SVG */}
                <svg viewBox="0 0 280 38" className="h-8 w-full overflow-visible" aria-hidden="true">
                  <motion.path
                    d="M 4 30 Q 48 10, 92 22 T 182 14 T 276 5"
                    fill="none"
                    stroke="url(#ckSpark)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.4, ease: 'easeOut' }}
                  />
                  <defs>
                    <linearGradient id="ckSpark" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#6D4AFF" />
                      <stop offset="55%" stopColor="#06B6D4" />
                      <stop offset="100%" stopColor="#84CC16" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            )}
          </motion.div>

          {/* Floating Transaction Pills */}
          <motion.div
            style={shouldReduceMotion ? undefined : { x: layerFastX, y: layerSlowY }}
            animate={floatLoop(5.8, 10, 0.9)}
            className="relative z-30 ml-auto -mt-4 mr-1 flex w-fit items-center gap-3 rounded-2xl border border-white/80 bg-white/90 px-4 py-2.5 shadow-xl shadow-[#171326]/10 backdrop-blur-xl dark:border-white/15 dark:bg-[#17133B]/90 dark:shadow-black/50"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F0FDF4] text-[#16A34A] dark:bg-lime-400/15 dark:text-lime-300">
              <ArrowDownLeft size={16} />
            </span>
            <div className="leading-tight">
              <p className="text-[11px] font-bold text-[#171326] dark:text-white">Salary Credited</p>
              <p className="text-[10px] text-[#6B667A] dark:text-slate-400">Auto-categorized · LKR</p>
            </div>
            <span className="text-xs font-black text-[#16A34A] dark:text-lime-300">+85,000</span>
          </motion.div>

          <motion.div
            style={shouldReduceMotion ? undefined : { x: layerSlowX, y: layerFastY }}
            animate={floatLoop(6.8, 8, 1.6)}
            className="relative z-30 mt-3 ml-2 flex w-fit items-center gap-2.5 rounded-2xl border border-white/80 bg-white/90 px-3.5 py-2 shadow-lg backdrop-blur-xl dark:border-white/15 dark:bg-[#151133]/85"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300">
              <ArrowUpRight size={13} />
            </span>
            <span className="text-[11px] font-semibold text-[#171326] dark:text-slate-200">
              Internet Bill · <strong className="font-bold">-LKR 3,500</strong>
            </span>
          </motion.div>
        </div>
      </div>

      {/* Bottom Trust Strip */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-[#6D4AFF]/15 pt-4 text-xs text-[#6B667A] dark:border-white/10 dark:text-slate-400">
        <span>© {new Date().getFullYear()} {BRAND.copyrightName}</span>
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#171326] dark:text-slate-300">
          <ShieldCheck size={14} className="text-[#16A34A] dark:text-lime-400" />
          JWT &amp; bcrypt Secured
        </span>
      </div>
    </div>
  );
}
