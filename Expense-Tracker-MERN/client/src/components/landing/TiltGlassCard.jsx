import { useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import clsx from 'clsx';

export default function TiltGlassCard({
  children,
  className = '',
  glowColor = 'rgba(139, 92, 246, 0.16)',
}) {
  const ref = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, active: false });

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 180, damping: 20 });
  const rotateY = useSpring(ry, { stiffness: 180, damping: 20 });

  const handleMouseMove = (e) => {
    if (shouldReduceMotion) return;
    if (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches) return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rx.set((0.5 - py) * 6.5);
    ry.set((px - 0.5) * 6.5);
    setSpotlight({ x: px * 100, y: py * 100, active: true });
  };

  const handleMouseLeave = () => {
    rx.set(0);
    ry.set(0);
    setSpotlight((prev) => ({ ...prev, active: false }));
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        shouldReduceMotion
          ? undefined
          : {
              transformPerspective: 900,
              rotateX,
              rotateY,
            }
      }
      className={clsx(
        'relative overflow-hidden rounded-[28px] border border-[#E8E5F0] bg-white/95 shadow-[0_8px_28px_rgba(23,19,38,0.05)] backdrop-blur-xl transition-colors duration-300 hover:border-[#6D4AFF]/40 dark:border-white/10 dark:bg-[#160d24]/85 dark:shadow-[0_20px_50px_rgba(0,0,0,0.48)] dark:hover:border-[#8B5CF6]/45',
        className
      )}
    >
      {/* Dynamic Cursor Hover Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spotlight.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${spotlight.x}% ${spotlight.y}%, ${glowColor}, transparent 70%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}
