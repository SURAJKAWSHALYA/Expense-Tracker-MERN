import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import {
  ArrowDownLeft,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import MotionIllustration from '../ui/MotionIllustration';
import { BRAND } from '../../config/brand';

const PARTICLES = [
  { id: 1, left: '12%', top: '18%', size: 5, delay: 0, duration: 5.5, color: 'bg-[#6D4AFF]/55 dark:bg-[#8B5CF6]/70' },
  { id: 2, left: '84%', top: '22%', size: 6, delay: 1.1, duration: 6.4, color: 'bg-yellow-400/75' },
  { id: 3, left: '72%', top: '76%', size: 4, delay: 0.6, duration: 5.8, color: 'bg-[#84CC16]/75 dark:bg-fintech-accent/70' },
  { id: 4, left: '22%', top: '82%', size: 5, delay: 1.8, duration: 6.8, color: 'bg-violet-500/70' },
  { id: 5, left: '52%', top: '12%', size: 4, delay: 2.2, duration: 5.2, color: 'bg-amber-400/70' },
];

const VARIANT_CONFIG = {
  login: {
    eyebrow: 'Real-Time Personal Finance',
    title: 'Every rupee tracked with clarity.',
    desc: 'Monitor cash flow, category budgets, and savings milestones inside your protected CoinKeeper LK workspace.',
    mainSrc: '/assets/illustrations/security-shield.png',
    mainAlt: '3D Security shield protecting CoinKeeper LK login',
    mainPreset: 'security',
    mainGlow: 'violet',
    secondarySrc: '/assets/illustrations/payment-wallet.png',
    secondaryAlt: '3D Payment wallet and cards',
    secondaryPreset: 'wallet',
  },
  register: {
    eyebrow: 'Smart Financial Onboarding',
    title: 'Start smarter money habits today.',
    desc: 'Create your profile, pick Free, Pro, or Premium in LKR, and grow your savings effortlessly.',
    mainSrc: '/assets/illustrations/user-profile.png',
    mainAlt: '3D User profile fintech onboarding illustration',
    mainPreset: 'welcome',
    mainGlow: 'amber',
    secondarySrc: null,
  },
  recovery: {
    eyebrow: 'Account Recovery Protection',
    title: 'Single-use recovery, locked down.',
    desc: 'Reset tokens are hashed securely, expire in 15 minutes, and invalidate immediately after use.',
    mainSrc: '/assets/illustrations/email-recovery.png',
    mainAlt: '3D Password recovery illustration',
    mainPreset: 'security',
    mainGlow: 'violet',
    secondarySrc: null,
  },
  verify: {
    eyebrow: 'Verified Workspace Activation',
    title: 'One step away from your dashboard.',
    desc: 'Email verification protects your personal ledger before unlocking your CoinKeeper LK session.',
    mainSrc: '/assets/illustrations/account-security.png',
    mainAlt: '3D Account security verification illustration',
    mainPreset: 'security',
    mainGlow: 'emerald',
    secondarySrc: null,
  },
};

export default function FintechVisualPanel({ variant = 'login' }) {
  const shouldReduceMotion = useReducedMotion();
  const cfg = VARIANT_CONFIG[variant] || VARIANT_CONFIG.login;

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

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[2rem] border border-[#E8E5F0] bg-gradient-to-br from-[#F8F7FF] via-white to-[#F0EBFF] p-8 xl:p-10 text-[#171326] shadow-xl shadow-[#6D4AFF]/10 dark:border-white/10 dark:from-[#0d0714] dark:via-[#160d24] dark:to-[#22123c] dark:text-white dark:shadow-[0_30px_90px_rgba(0,0,0,0.65)] transition-colors duration-500"
    >
      {/* Architectural Grid Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35] dark:opacity-[0.18]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(109,74,255,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(109,74,255,0.14) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Ambient Brand Orbs (Persistent across Login <-> Register switch) */}
      <motion.div
        aria-hidden="true"
        animate={shouldReduceMotion ? undefined : { scale: [1, 1.12, 1], opacity: [0.45, 0.72, 0.45] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -left-20 -top-20 h-80 w-80 rounded-full bg-[#6D4AFF]/20 blur-[90px] dark:bg-[#8B5CF6]/30"
      />
      <motion.div
        aria-hidden="true"
        animate={shouldReduceMotion ? undefined : { scale: [1.05, 0.94, 1.05], opacity: [0.4, 0.65, 0.4] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
        className="pointer-events-none absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-[#FACC15]/20 blur-[95px] dark:bg-yellow-400/15"
      />

      {/* Subtle Floating Particles */}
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

      {/* Top Copy with Smooth Crossfade Between Auth Routes */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`copy-${variant}`}
          initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10 }}
          transition={{ duration: 0.28 }}
          className="relative z-10 space-y-2 max-w-md"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E5F0] bg-white/85 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#6D4AFF] backdrop-blur-md dark:border-yellow-400/25 dark:bg-yellow-400/10 dark:text-yellow-400">
            <Sparkles size={12} />
            {cfg.eyebrow}
          </span>
          <h2 className="text-2xl xl:text-3xl font-black tracking-tight leading-tight">
            {cfg.title}
          </h2>
          <p className="text-xs xl:text-sm text-[#6B667A] dark:text-slate-300 leading-relaxed">
            {cfg.desc}
          </p>
        </motion.div>
      </AnimatePresence>

      {/* Central Layered 3D Illustration Stage */}
      <div className="relative z-10 my-4 flex flex-1 items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={`visual-${variant}`}
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.32 }}
            className="relative flex w-full max-w-[460px] flex-col items-center justify-center py-4"
          >
            {/* Primary Transparent 3D Illustration with Mouse Parallax */}
            <motion.div
              style={shouldReduceMotion ? undefined : { x: layerSlowX, y: layerSlowY }}
              className="relative z-20 flex items-center justify-center"
            >
              <MotionIllustration
                src={cfg.mainSrc}
                alt={cfg.mainAlt}
                preset={cfg.mainPreset}
                glow={cfg.mainGlow}
                lazy={false}
                className="h-60 w-60 xl:h-72 xl:w-72"
              />
            </motion.div>

            {/* Secondary Floating Payment Wallet on Login */}
            {cfg.secondarySrc && (
              <motion.div
                style={shouldReduceMotion ? undefined : { x: layerFastX, y: layerFastY }}
                className="absolute -right-2 bottom-10 z-30 hidden xl:flex items-center justify-center rounded-2xl border border-[#E8E5F0] bg-white/80 p-2 shadow-xl backdrop-blur-md dark:border-white/15 dark:bg-[#160d24]/85"
              >
                <MotionIllustration
                  src={cfg.secondarySrc}
                  alt={cfg.secondaryAlt}
                  preset={cfg.secondaryPreset}
                  glow="violet"
                  lazy={false}
                  delay={0.15}
                  className="h-24 w-36"
                />
              </motion.div>
            )}

            {/* Contextual Glassmorphic Stat Pill */}
            {variant === 'register' ? (
              <motion.div
                style={shouldReduceMotion ? undefined : { x: layerFastX, y: layerSlowY }}
                className="relative z-30 -mt-3 w-full max-w-[360px] rounded-2xl border border-[#E8E5F0] bg-white/90 p-3.5 shadow-xl backdrop-blur-xl dark:border-white/15 dark:bg-[#160d24]/90"
              >
                <div className="space-y-1.5 text-xs">
                  {[
                    { label: 'Free, Pro & Premium LKR tiers' },
                    { label: 'Real-time analytics & category budgets' },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-2 font-semibold text-[#171326] dark:text-slate-200">
                      <CheckCircle2 size={14} className="text-[#16A34A] dark:text-fintech-accent shrink-0" />
                      <span>{item.label}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ) : variant === 'login' ? (
              <motion.div
                style={shouldReduceMotion ? undefined : { x: layerSlowX, y: layerFastY }}
                className="relative z-30 -mt-2 mr-auto ml-1 flex w-fit items-center gap-3 rounded-2xl border border-[#E8E5F0] bg-white/90 px-4 py-2.5 shadow-xl backdrop-blur-xl dark:border-white/15 dark:bg-[#160d24]/90"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#ECFCCB] text-[#16A34A] dark:bg-fintech-accent/15 dark:text-fintech-accent">
                  <ArrowDownLeft size={16} />
                </span>
                <div className="leading-tight">
                  <p className="text-[11px] font-bold text-[#171326] dark:text-white">Protected LKR Ledger</p>
                  <p className="text-[10px] text-[#6B667A] dark:text-slate-400">Encrypted sessions &amp; alerts</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFCCB] px-2 py-0.5 text-[10px] font-black text-[#16A34A] dark:bg-fintech-accent/15 dark:text-fintech-accent">
                  <TrendingUp size={11} /> Live
                </span>
              </motion.div>
            ) : null}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Trust Footer */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-[#E8E5F0] pt-4 text-xs text-[#6B667A] dark:border-white/10 dark:text-slate-400">
        <span>© {new Date().getFullYear()} {BRAND.copyrightName}</span>
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#171326] dark:text-slate-300">
          <ShieldCheck size={14} className="text-[#16A34A] dark:text-fintech-accent" />
          JWT &amp; bcrypt Secured
        </span>
      </div>
    </div>
  );
}
