import { useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import clsx from 'clsx';

export default function MagneticButton({
  children,
  className = '',
  variant = 'primary', // 'primary' | 'purple' | 'yellow' | 'lime' | 'glass'
  strength = 0.22,
  glowHalo = false,
  loading = false,
  onClick,
  type = 'button',
  id,
  disabled = false,
  ...props
}) {
  const ref = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const isDisabled = disabled || loading;

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 220, damping: 18, mass: 0.25 });
  const springY = useSpring(y, { stiffness: 220, damping: 18, mass: 0.25 });

  const handleMouseMove = (e) => {
    if (shouldReduceMotion || isDisabled) return;
    if (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches) return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const variantStyles = {
    primary:
      'bg-[#6D4AFF] hover:bg-[#5B38EB] text-white shadow-[0_12px_32px_rgba(109,74,255,0.28)] dark:bg-[#FACC15] dark:hover:bg-yellow-300 dark:text-[#171326] dark:shadow-[0_12px_32px_rgba(250,204,21,0.26)]',
    purple:
      'bg-gradient-to-r from-[#6D4AFF] to-[#8B5CF6] hover:from-[#5B38EB] hover:to-[#7C3AED] text-white shadow-[0_12px_32px_rgba(109,74,255,0.3)]',
    yellow:
      'bg-[#FACC15] hover:bg-yellow-300 text-[#171326] shadow-[0_12px_32px_rgba(250,204,21,0.28)]',
    lime:
      'bg-[#84CC16] hover:bg-lime-400 dark:bg-[#b2ff05] text-[#171326] shadow-[0_12px_32px_rgba(132,204,22,0.28)]',
    glass:
      'bg-white/90 text-[#171326] border border-[#E8E5F0] hover:border-[#6D4AFF]/50 hover:bg-[#F8F7FF] dark:bg-white/[0.06] dark:text-white dark:border-white/15 dark:hover:border-[#8B5CF6]/60 dark:hover:bg-white/[0.11] backdrop-blur-xl shadow-sm dark:shadow-[0_8px_28px_rgba(0,0,0,0.3)]',
  }[variant] || 'bg-[#6D4AFF] text-white dark:bg-[#FACC15] dark:text-[#171326]';

  return (
    <motion.div
      ref={ref}
      style={shouldReduceMotion ? undefined : { x: springX, y: springY }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={clsx('relative inline-flex', className.includes('w-full') && 'w-full')}
    >
      {glowHalo && !isDisabled && !shouldReduceMotion && (
        <motion.span
          aria-hidden="true"
          animate={{ opacity: [0.32, 0.65, 0.32], scale: [0.98, 1.02, 0.98] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -inset-1 rounded-full bg-gradient-to-r from-[#6D4AFF]/45 via-[#8B5CF6]/35 to-[#FACC15]/45 dark:from-[#8B5CF6]/45 dark:via-[#FACC15]/40 dark:to-[#b2ff05]/35 blur-md"
        />
      )}

      <motion.button
        id={id}
        type={type}
        disabled={isDisabled}
        onClick={onClick}
        whileHover={shouldReduceMotion || isDisabled ? undefined : { scale: 1.02 }}
        whileTap={shouldReduceMotion || isDisabled ? undefined : { scale: 0.98 }}
        className={clsx(
          'group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-full px-7 py-3.5 text-sm font-bold tracking-wide transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D4AFF] dark:focus-visible:outline-yellow-400 disabled:opacity-60 disabled:cursor-not-allowed',
          variantStyles,
          className
        )}
        {...props}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full"
        />
        <span className={clsx('relative z-10 inline-flex items-center gap-2', loading && 'opacity-0')}>
          {children}
        </span>
        {loading && (
          <span className="absolute inset-0 z-20 flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
          </span>
        )}
      </motion.button>
    </motion.div>
  );
}
