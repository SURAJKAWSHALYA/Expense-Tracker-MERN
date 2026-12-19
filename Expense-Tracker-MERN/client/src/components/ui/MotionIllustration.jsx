import { motion, useReducedMotion } from 'framer-motion';
import clsx from 'clsx';

const GLOW_CLASSES = {
  violet: 'bg-[#6D4AFF]/20 dark:bg-violet-500/25',
  emerald: 'bg-emerald-400/20 dark:bg-lime-400/20',
  amber: 'bg-amber-400/20 dark:bg-yellow-400/20',
  cyan: 'bg-cyan-400/20 dark:bg-cyan-400/20',
  rose: 'bg-rose-400/15 dark:bg-rose-500/20',
};

const PRESET_MOTIONS = {
  wallet: {
    initial: { opacity: 0, y: 12, scale: 0.96 },
    enter: { opacity: 1, y: 0, scale: 1 },
    float: { y: [-5, 5, -5], rotate: [-1.4, 1.4, -1.4] },
    duration: 5.8,
  },
  coin: {
    initial: { opacity: 0, y: 10 },
    enter: { opacity: 1, y: 0 },
    float: { y: [-6, 4, -6] },
    duration: 4.8,
  },
  income: {
    initial: { opacity: 0, y: 18, scale: 0.95 },
    enter: { opacity: 1, y: 0, scale: 1 },
    float: { y: [0, -7, 0] },
    duration: 5.2,
  },
  expense: {
    initial: { opacity: 0, y: 12, scale: 0.96 },
    enter: { opacity: 1, y: 0, scale: 1 },
    float: { y: [-4, 4, -4], x: [-2, 2, -2] },
    duration: 6.0,
  },
  analytics: {
    initial: { opacity: 0, scale: 0.94, y: 10 },
    enter: { opacity: 1, scale: 1, y: 0 },
    float: { y: [-3, 3, -3] },
    duration: 6.4,
  },
  savings: {
    initial: { opacity: 0, y: 14, scale: 0.95 },
    enter: { opacity: 1, y: 0, scale: 1 },
    float: { y: [-5, 5, -5] },
    duration: 5.6,
  },
  security: {
    initial: { opacity: 0, scale: 0.95 },
    enter: { opacity: 1, scale: 1 },
    float: { y: [-3, 3, -3] },
    duration: 6.2,
  },
  welcome: {
    initial: { opacity: 0, scale: 0.88, y: 16 },
    enter: { opacity: 1, scale: 1, y: 0 },
    float: { y: [-6, 6, -6], rotate: [-1, 1, -1] },
    duration: 5.4,
  },
  empty: {
    initial: { opacity: 0, y: 10 },
    enter: { opacity: 1, y: 0 },
    float: { y: [-5, 5, -5] },
    duration: 5.6,
  },
};

export default function MotionIllustration({
  src,
  alt,
  preset = 'wallet',
  glow = 'violet',
  lazy = true,
  delay = 0,
  className = '',
  imgClassName = '',
  showGlow = true,
}) {
  const shouldReduceMotion = useReducedMotion();
  const config = PRESET_MOTIONS[preset] || PRESET_MOTIONS.wallet;
  const glowTint = GLOW_CLASSES[glow] || GLOW_CLASSES.violet;

  return (
    <motion.div
      initial={shouldReduceMotion ? false : config.initial}
      animate={config.enter}
      transition={{ duration: 0.55, delay, ease: 'easeOut' }}
      className={clsx('relative inline-flex items-center justify-center select-none', className)}
    >
      {showGlow && (
        <motion.div
          aria-hidden="true"
          animate={
            !shouldReduceMotion && preset === 'security'
              ? { opacity: [0.3, 0.65, 0.3], scale: [0.95, 1.06, 0.95] }
              : undefined
          }
          transition={
            !shouldReduceMotion && preset === 'security'
              ? { duration: 4.4, repeat: Infinity, ease: 'easeInOut' }
              : undefined
          }
          className={clsx(
            'pointer-events-none absolute inset-3 rounded-full blur-2xl opacity-55',
            glowTint
          )}
        />
      )}

      <motion.img
        src={src}
        alt={alt}
        loading={lazy ? 'lazy' : 'eager'}
        decoding="async"
        draggable={false}
        animate={shouldReduceMotion ? undefined : config.float}
        transition={
          shouldReduceMotion
            ? undefined
            : {
                duration: config.duration,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: delay + 0.15,
              }
        }
        className={clsx(
          'relative z-10 h-full w-full max-w-full object-contain',
          'drop-shadow-[0_14px_24px_rgba(23,19,38,0.14)] dark:drop-shadow-[0_16px_28px_rgba(0,0,0,0.48)]',
          imgClassName
        )}
      />
    </motion.div>
  );
}
