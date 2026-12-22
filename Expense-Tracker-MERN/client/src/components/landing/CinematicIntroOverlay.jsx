import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import BrandLogo from '../ui/BrandLogo';
import SpiralParticleCanvas from './SpiralParticleCanvas';

/**
 * 2.75s Cinematic Opening Sequence matching CoinKeeper LK brand colors
 * (Obsidian Purple #0d0714 + Purple #8B5CF6 + Yellow #FACC15 + Lime #b2ff05).
 */
export default function CinematicIntroOverlay({ onComplete }) {
  const shouldReduceMotion = useReducedMotion();
  const [phase, setPhase] = useState('spark'); // 'spark' | 'ring' | 'reveal' | 'exit'

  useEffect(() => {
    if (shouldReduceMotion) {
      onComplete?.();
      return undefined;
    }

    const t1 = setTimeout(() => setPhase('ring'), 320);
    const t2 = setTimeout(() => setPhase('reveal'), 1050);
    const t3 = setTimeout(() => setPhase('exit'), 2250);
    const t4 = setTimeout(() => onComplete?.(), 2750);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [shouldReduceMotion, onComplete]);

  if (shouldReduceMotion) return null;

  return (
    <AnimatePresence>
      <motion.div
        key="ck-cinematic-intro"
        initial={{ opacity: 1 }}
        animate={{ opacity: phase === 'exit' ? 0 : 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#0d0714]"
      >
        {/* Orbiting spiral particle field */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: phase === 'spark' ? 0.25 : phase === 'exit' ? 0 : 1 }}
          transition={{ duration: 0.6 }}
          className="absolute inset-0"
        >
          <SpiralParticleCanvas mode="intro" />
        </motion.div>

        {/* Central ambient purple + yellow halo */}
        <motion.div
          initial={{ scale: 0.2, opacity: 0 }}
          animate={
            phase === 'spark'
              ? { scale: 0.35, opacity: 0.9 }
              : phase === 'ring'
                ? { scale: 1, opacity: 0.78 }
                : phase === 'reveal'
                  ? { scale: 1.25, opacity: 0.85 }
                  : { scale: 2.2, opacity: 0 }
          }
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.42)_0%,rgba(250,204,21,0.16)_48%,transparent_72%)] blur-2xl"
        />

        {/* Core energy spark */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={
            phase === 'spark'
              ? { scale: 1, opacity: 1 }
              : { scale: 0, opacity: 0 }
          }
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="absolute h-4 w-4 rounded-full bg-[#8B5CF6] shadow-[0_0_28px_8px_rgba(139,92,246,0.9)]"
        />

        {/* Flowing Circular Spiral Ring */}
        <motion.svg
          viewBox="0 0 360 360"
          className="pointer-events-none absolute h-[280px] w-[280px] sm:h-[360px] sm:w-[360px]"
          initial={{ scale: 0.12, opacity: 0, rotate: -40 }}
          animate={
            phase === 'spark'
              ? { scale: 0.15, opacity: 0 }
              : phase === 'exit'
                ? { scale: 2.8, opacity: 0, rotate: 95 }
                : { scale: 1, opacity: 1, rotate: 45 }
          }
          transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
        >
          <defs>
            <linearGradient id="introRingBrand" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6D4AFF" />
              <stop offset="50%" stopColor="#8B5CF6" />
              <stop offset="80%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#b2ff05" />
            </linearGradient>
          </defs>
          <motion.circle
            cx="180"
            cy="180"
            r="142"
            fill="none"
            stroke="url(#introRingBrand)"
            strokeWidth="2.4"
            strokeLinecap="round"
            initial={{ pathLength: 0.08 }}
            animate={{ pathLength: phase === 'spark' ? 0.12 : 1 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          />
          <motion.circle
            cx="180"
            cy="180"
            r="122"
            fill="none"
            stroke="rgba(250, 204, 21, 0.45)"
            strokeWidth="1.2"
            strokeDasharray="10 14"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: phase === 'spark' ? 0 : 1 }}
            transition={{ duration: 1.1, delay: 0.1 }}
          />
        </motion.svg>

        {/* CoinKeeper LK Logo Reveal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.84, y: 10 }}
          animate={
            phase === 'reveal'
              ? { opacity: 1, scale: 1, y: 0 }
              : phase === 'exit'
                ? { opacity: 0, scale: 1.12 }
                : { opacity: 0, scale: 0.84 }
          }
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 flex flex-col items-center gap-3 text-center px-4"
        >
          <div className="rounded-3xl border border-[#8B5CF6]/35 bg-[#160d24]/85 px-6 py-4 shadow-[0_0_50px_rgba(109,74,255,0.35)] backdrop-blur-xl">
            <BrandLogo variant="compact" size="xl" surface="dark" showTagline />
          </div>
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-yellow-400">
            Financial Clarity · Real-Time Control
          </p>
        </motion.div>

        <button
          type="button"
          onClick={() => onComplete?.()}
          className="absolute bottom-7 right-7 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold text-slate-300 backdrop-blur-md transition hover:border-yellow-400/60 hover:text-yellow-400"
        >
          Skip Intro →
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
