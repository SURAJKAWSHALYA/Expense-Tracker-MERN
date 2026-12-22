import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';

/**
 * 60fps canvas renderer for CoinKeeper LK brand-tinted Purple / Yellow / Lime
 * ambient particles and flowing intro spiral ring paths.
 */
export default function SpiralParticleCanvas({
  className = '',
  mode = 'ambient', // 'intro' | 'ambient'
}) {
  const canvasRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const { theme } = useTheme();
  const isDark = theme === 'dark' || mode === 'intro';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = 0;
    let width = 0;
    let height = 0;
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    const count = mode === 'intro' ? (isMobile ? 42 : 76) : isMobile ? 20 : 42;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width || window.innerWidth;
      height = rect.height || window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const particles = Array.from({ length: count }, (_, idx) => {
      const mod = idx % 5;
      const color =
        mod === 0
          ? '250, 204, 21' // Brand Yellow (#FACC15)
          : mod === 1
            ? isDark
              ? '178, 255, 5' // Dark Lime (#b2ff05)
              : '132, 204, 22' // Light Lime (#84CC16)
            : mod % 2 === 0
              ? '139, 92, 246' // Secondary Purple (#8B5CF6)
              : '109, 74, 255'; // Primary Purple (#6D4AFF)

      return {
        angle: (idx / count) * Math.PI * 2,
        radiusFactor: 0.16 + ((idx * 17) % 100) / 160,
        speed: (mode === 'intro' ? 0.015 : 0.0022) + (idx % 5) * 0.00055,
        size: mod === 0 ? 1.8 + (idx % 2) : 1.3 + (idx % 3) * 0.65,
        alpha: isDark ? 0.35 + (idx % 5) * 0.11 : 0.22 + (idx % 5) * 0.07,
        color,
        driftX: ((idx % 19) - 9) * 0.11,
        driftY: ((idx % 13) - 6) * 0.11,
        x: Math.random() * width,
        y: Math.random() * height,
      };
    });

    const renderFrame = (timeMs) => {
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      const baseR = Math.min(width, height) * (isMobile ? 0.32 : 0.28);

      if (mode === 'intro') {
        const t = timeMs * 0.0012;
        for (let ring = 0; ring < 3; ring += 1) {
          ctx.beginPath();
          const steps = 110;
          for (let s = 0; s <= steps; s += 1) {
            const p = s / steps;
            const theta = p * Math.PI * 2.2 + t * (ring % 2 === 0 ? 1 : -0.7) + ring * 2.1;
            const wobble = Math.sin(p * Math.PI * 4 + t * 2) * 8;
            const r = baseR * (0.72 + ring * 0.16) + wobble;
            const px = cx + Math.cos(theta) * r;
            const py = cy + Math.sin(theta) * r;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle =
            ring === 1
              ? 'rgba(250, 204, 21, 0.38)'
              : ring === 2
                ? 'rgba(178, 255, 5, 0.3)'
                : 'rgba(139, 92, 246, 0.48)';
          ctx.lineWidth = ring === 0 ? 2.1 : 1.3;
          ctx.stroke();
        }
      }

      for (let i = 0; i < particles.length; i += 1) {
        const pt = particles[i];
        if (!shouldReduceMotion) {
          pt.angle += pt.speed;
          if (mode === 'ambient') {
            pt.x += pt.driftX;
            pt.y += pt.driftY;
            if (pt.x < -10) pt.x = width + 10;
            if (pt.x > width + 10) pt.x = -10;
            if (pt.y < -10) pt.y = height + 10;
            if (pt.y > height + 10) pt.y = -10;
          }
        }

        let px = pt.x;
        let py = pt.y;

        if (mode === 'intro') {
          const orbit = baseR * (0.68 + pt.radiusFactor * 0.65);
          px = cx + Math.cos(pt.angle) * orbit;
          py = cy + Math.sin(pt.angle) * orbit;
        }

        ctx.beginPath();
        ctx.arc(px, py, pt.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${pt.color}, ${pt.alpha})`;
        ctx.fill();
      }

      if (!shouldReduceMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    if (shouldReduceMotion) {
      renderFrame(0);
    } else {
      rafId = requestAnimationFrame(renderFrame);
    }

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [mode, shouldReduceMotion, isDark]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
