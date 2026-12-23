import { motion, useReducedMotion } from 'framer-motion';

/**
 * Subtle CoinKeeper LK energy ring forming behind the authentication panel
 * during the ~800-1200ms entrance animation.
 */
export default function AuthEnergyRing({ variant = 'login' }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
    >
      {/* Backlight Glow keyed subtly to active auth variant */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.72 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className={`h-[440px] w-[440px] sm:h-[560px] sm:w-[560px] rounded-full blur-[110px] transition-colors duration-700 ${
          variant === 'register'
            ? 'bg-[radial-gradient(circle,rgba(139,92,246,0.22)_0%,rgba(178,255,5,0.09)_55%,transparent_75%)] dark:bg-[radial-gradient(circle,rgba(139,92,246,0.3)_0%,rgba(178,255,5,0.1)_55%,transparent_75%)]'
            : 'bg-[radial-gradient(circle,rgba(109,74,255,0.2)_0%,rgba(250,204,21,0.12)_55%,transparent_75%)] dark:bg-[radial-gradient(circle,rgba(109,74,255,0.32)_0%,rgba(250,204,21,0.13)_55%,transparent_75%)]'
        }`}
      />

      {/* Outer Rotating Orbital SVG Ring (desktop/tablet crisp) */}
      <motion.svg
        viewBox="0 0 520 520"
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.84, rotate: -25 }}
        animate={
          shouldReduceMotion
            ? { opacity: 0.45, scale: 1 }
            : { opacity: 0.75, scale: 1, rotate: 360 }
        }
        transition={
          shouldReduceMotion
            ? { duration: 0.5 }
            : {
                opacity: { duration: 0.75, delay: 0.12 },
                scale: { duration: 0.85, delay: 0.12, ease: [0.22, 1, 0.36, 1] },
                rotate: { duration: 54, repeat: Infinity, ease: 'linear' },
              }
        }
        className="hidden sm:block absolute h-[520px] w-[520px] lg:h-[620px] lg:w-[620px]"
      >
        <defs>
          <linearGradient id="authRingBrand" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6D4AFF" stopOpacity="0.55" />
            <stop offset="50%" stopColor="#8B5CF6" stopOpacity="0.35" />
            <stop offset="85%" stopColor="#FACC15" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#84CC16" stopOpacity="0.4" />
          </linearGradient>
        </defs>

        <motion.circle
          cx="260"
          cy="260"
          r="242"
          fill="none"
          stroke="url(#authRingBrand)"
          strokeWidth="1.4"
          strokeDasharray="10 14"
          initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0.15 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        />

        <circle cx="260" cy="18" r="4" fill="#8B5CF6" />
        <circle cx="502" cy="260" r="3.5" fill="#FACC15" />
      </motion.svg>

      {/* Inner Counter-Rotating Dotted Halo */}
      <motion.svg
        viewBox="0 0 420 420"
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.88 }}
        animate={
          shouldReduceMotion
            ? { opacity: 0.35, scale: 1 }
            : { opacity: 0.55, scale: 1, rotate: -360 }
        }
        transition={
          shouldReduceMotion
            ? { duration: 0.5 }
            : {
                opacity: { duration: 0.75, delay: 0.2 },
                scale: { duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] },
                rotate: { duration: 40, repeat: Infinity, ease: 'linear' },
              }
        }
        className="hidden sm:block absolute h-[420px] w-[420px] lg:h-[490px] lg:w-[490px]"
      >
        <circle
          cx="210"
          cy="210"
          r="198"
          fill="none"
          stroke="rgba(250, 204, 21, 0.24)"
          strokeWidth="1"
          strokeDasharray="4 12"
        />
      </motion.svg>
    </div>
  );
}
