import { useEffect, useState } from 'react';
import { AnimatePresence, motion, MotionConfig, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { ArrowLeft, Moon, Sun } from 'lucide-react';
import BrandLogo from '../components/ui/BrandLogo';
import FintechVisualPanel from '../components/auth/FintechVisualPanel';
import AuthEnergyRing from '../components/auth/AuthEnergyRing';
import SpiralParticleCanvas from '../components/landing/SpiralParticleCanvas';
import MotionIllustration from '../components/ui/MotionIllustration';
import { useTheme } from '../context/ThemeContext';

const MOBILE_ILLUSTRATIONS = {
  login: { src: '/assets/illustrations/security-shield.png', alt: 'CoinKeeper LK security', preset: 'security' },
  register: { src: '/assets/illustrations/user-profile.png', alt: 'CoinKeeper LK profile onboarding', preset: 'welcome' },
  recovery: { src: '/assets/illustrations/email-recovery.png', alt: 'CoinKeeper LK password recovery', preset: 'security' },
  verify: { src: '/assets/illustrations/account-security.png', alt: 'CoinKeeper LK email verification', preset: 'security' },
};

function resolveVariant(pathname) {
  if (pathname === '/register') return 'register';
  if (pathname === '/forgot-password' || pathname === '/reset-password') return 'recovery';
  if (pathname === '/verify') return 'verify';
  return 'login';
}

export function AuthShellLayout() {
  const location = useLocation();
  const variant = resolveVariant(location.pathname);
  return <AuthLayoutFrame variant={variant} />;
}

function AuthLayoutFrame({ children, variant = 'login', title, subtitle }) {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const [entered, setEntered] = useState(false);

  const mobileArtwork = MOBILE_ILLUSTRATIONS[variant] || MOBILE_ILLUSTRATIONS.login;

  // Ultra-subtle desktop perspective tilt so card feels 3D without disturbing typing
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 140, damping: 22 });
  const rotateY = useSpring(ry, { stiffness: 140, damping: 22 });

  useEffect(() => {
    const id = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const handleCardMove = (e) => {
    if (shouldReduceMotion) return;
    if (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rx.set((0.5 - py) * 2.2);
    ry.set((px - 0.5) * 2.2);
  };

  const handleCardLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen w-full overflow-x-clip bg-[#F5F6FA] text-[#171326] transition-colors duration-500 dark:bg-fintech-dark dark:text-white">
        {/* Step 1: Ambient Particles & Variant-Shifting Atmospheric Glows */}
        <motion.div
          aria-hidden="true"
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        >
          <SpiralParticleCanvas mode="ambient" />

          <motion.div
            animate={{
              x: variant === 'register' ? 40 : 0,
              y: variant === 'register' ? -20 : 0,
            }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className={`absolute -left-24 -top-16 h-[440px] w-[440px] rounded-full blur-[130px] transition-colors duration-700 ${
              variant === 'register'
                ? 'bg-[#8B5CF6]/20 dark:bg-fintech-primary/25'
                : 'bg-[#6D4AFF]/15 dark:bg-[#6D4AFF]/25'
            }`}
          />

          <motion.div
            animate={{
              x: variant === 'register' ? -35 : 0,
              y: variant === 'register' ? 20 : 0,
            }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className={`absolute -right-24 -bottom-16 h-[440px] w-[440px] rounded-full blur-[130px] transition-colors duration-700 ${
              variant === 'register'
                ? 'bg-[#84CC16]/15 dark:bg-fintech-accent/15'
                : 'bg-[#FACC15]/15 dark:bg-yellow-400/15'
            }`}
          />
        </motion.div>

        {/* Step 4: Persistent Header Logo + Utility Controls */}
        <motion.header
          initial={shouldReduceMotion ? false : { opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-20 mx-auto flex w-full max-w-[1380px] items-center justify-between px-4 pt-4 sm:px-8 sm:pt-6"
        >
          <Link
            to="/"
            className="inline-flex items-center gap-3 hover:opacity-90 transition-opacity"
          >
            <BrandLogo variant="full" size="sm" surface="auto" />
          </Link>

          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#E8E5F0] bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-[#6B667A] backdrop-blur-md transition hover:border-[#6D4AFF]/45 hover:text-[#6D4AFF] dark:border-white/10 dark:bg-[#160d24]/80 dark:text-slate-300 dark:hover:border-yellow-400/40 dark:hover:text-yellow-400"
            >
              <ArrowLeft size={13} />
              Home
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E8E5F0] bg-white/85 text-[#6D4AFF] backdrop-blur-md transition hover:border-[#6D4AFF]/45 hover:bg-[#F8F7FF] dark:border-white/10 dark:bg-[#160d24]/80 dark:text-slate-300 dark:hover:text-yellow-400"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </motion.header>

        {/* Main Split Authentication Stage */}
        <main className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-col justify-center px-4 py-6 sm:px-8 sm:py-8 lg:min-h-[calc(100vh-84px)]">
          <div className="grid w-full items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
            {/* Left Persistent Visual Showcase (Desktop) */}
            <motion.section
              aria-hidden="true"
              initial={shouldReduceMotion ? false : { opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.65, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="hidden lg:col-span-6 lg:flex"
            >
              <FintechVisualPanel variant={variant} />
            </motion.section>

            {/* Right Animated Frosted Glass Authentication Card + Energy Ring */}
            <section className="relative flex items-center justify-center lg:col-span-6">
              {/* Step 2: Energy Ring Behind Auth Panel */}
              <AuthEnergyRing variant={variant} />

              {/* Step 3: Frosted Glass Panel Emerges with Depth & Subtle Animated Gradient Border */}
              <motion.div
                onMouseMove={handleCardMove}
                onMouseLeave={handleCardLeave}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: entered ? 1 : 1, y: 0, scale: 1 }}
                transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                style={
                  shouldReduceMotion
                    ? undefined
                    : {
                        transformPerspective: 1100,
                        rotateX,
                        rotateY,
                      }
                }
                className="relative z-10 w-full max-w-[510px] rounded-[30px] p-[1.5px] bg-gradient-to-br from-[#6D4AFF]/35 via-[#E8E5F0] to-[#FACC15]/40 dark:from-[#8B5CF6]/45 dark:via-white/10 dark:to-yellow-400/35 shadow-[0_24px_70px_rgba(23,19,38,0.09)] dark:shadow-[0_28px_90px_rgba(0,0,0,0.65)]"
              >
                <div className="relative overflow-hidden rounded-[29px] bg-white/95 p-6 backdrop-blur-2xl sm:p-8 xl:p-9 dark:bg-[#160d24]/95">
                  {/* Top Subtle Inner Rim Highlight */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#6D4AFF]/45 to-transparent dark:via-yellow-400/45"
                  />

                  {/* Mobile / Tablet Compact 3D Illustration */}
                  <div className="mb-4 flex justify-center lg:hidden">
                    <MotionIllustration
                      src={mobileArtwork.src}
                      alt={mobileArtwork.alt}
                      preset={mobileArtwork.preset}
                      glow="violet"
                      lazy={false}
                      className="h-24 w-24 sm:h-28 sm:w-28"
                    />
                  </div>

                  {/* Smooth Client-Side Transition Between Auth Screens */}
                  {children ? (
                    <>
                      {(title || subtitle) && (
                        <div className="mb-5 text-center sm:text-left">
                          {title && (
                            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#171326] dark:text-white">
                              {title}
                            </h1>
                          )}
                          {subtitle && (
                            <p className="mt-1.5 text-sm text-[#6B667A] dark:text-slate-300">
                              {subtitle}
                            </p>
                          )}
                        </div>
                      )}
                      {children}
                    </>
                  ) : (
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={location.pathname}
                        initial={shouldReduceMotion ? false : { opacity: 0, x: variant === 'register' ? 18 : -18 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={shouldReduceMotion ? undefined : { opacity: 0, x: variant === 'register' ? -18 : 18 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <Outlet />
                      </motion.div>
                    </AnimatePresence>
                  )}
                </div>
              </motion.div>
            </section>
          </div>
        </main>
      </div>
    </MotionConfig>
  );
}

export default function AuthLayout({ children, variant = 'login', title, subtitle }) {
  return (
    <AuthLayoutFrame variant={variant} title={title} subtitle={subtitle}>
      {children}
    </AuthLayoutFrame>
  );
}
