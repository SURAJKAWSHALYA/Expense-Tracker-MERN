import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowLeft, Moon, Sun } from 'lucide-react';
import BrandLogo from '../components/ui/BrandLogo';
import FintechVisualPanel from '../components/auth/FintechVisualPanel';
import MotionIllustration from '../components/ui/MotionIllustration';
import { useTheme } from '../context/ThemeContext';

const MOBILE_ILLUSTRATIONS = {
  login: { src: '/assets/illustrations/security-shield.png', alt: 'CoinKeeper LK security', preset: 'security' },
  register: { src: '/assets/illustrations/user-profile.png', alt: 'CoinKeeper LK profile onboarding', preset: 'welcome' },
  recovery: { src: '/assets/illustrations/email-recovery.png', alt: 'CoinKeeper LK password recovery', preset: 'security' },
  verify: { src: '/assets/illustrations/account-security.png', alt: 'CoinKeeper LK email verification', preset: 'security' },
};

export default function AuthLayout({
  children,
  title,
  subtitle,
  variant = 'login',
}) {
  const { theme, toggleTheme } = useTheme();
  const shouldReduceMotion = useReducedMotion();
  const mobileArtwork = MOBILE_ILLUSTRATIONS[variant] || MOBILE_ILLUSTRATIONS.login;

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#F5F6FA] text-[#171326] transition-colors duration-300 dark:bg-[#050714] dark:text-white">
      {/* Subtle Ambient Page Backdrop */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-24 top-0 h-[420px] w-[420px] rounded-full bg-[#6D4AFF]/10 blur-[120px] dark:bg-violet-600/15" />
        <div className="absolute -right-24 bottom-0 h-[420px] w-[420px] rounded-full bg-cyan-400/10 blur-[120px] dark:bg-cyan-500/10" />
      </div>

      {/* Top Navigation Utility Bar */}
      <header className="relative z-20 mx-auto flex w-full max-w-[1380px] items-center justify-between px-4 pt-4 sm:px-8 sm:pt-6">
        <Link
          to="/"
          className="inline-flex items-center gap-3 hover:opacity-90 transition-opacity"
        >
          <BrandLogo variant="compact" size="md" surface="auto" showTagline />
        </Link>

        <div className="flex items-center gap-2.5">
          <Link
            to="/"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#E8E5F0] bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-[#6B667A] backdrop-blur-md transition hover:border-[#6D4AFF]/40 hover:text-[#6D4AFF] dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-white"
          >
            <ArrowLeft size={13} />
            Home
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E8E5F0] bg-white/80 text-[#6B667A] backdrop-blur-md transition hover:border-[#6D4AFF]/40 hover:text-[#6D4AFF] dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-yellow-400"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </header>

      {/* Main Split Stage (natural vertical flow prevents clipping on any viewport) */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-col justify-center px-4 py-6 sm:px-8 sm:py-8 lg:min-h-[calc(100vh-84px)]">
        <div className="grid w-full items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left Animated Financial Showcase (Desktop) */}
          <motion.section
            aria-hidden="true"
            initial={shouldReduceMotion ? false : { opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="hidden lg:col-span-6 lg:flex"
          >
            <FintechVisualPanel variant={variant} />
          </motion.section>

          {/* Right Form Container */}
          <section className="flex items-center justify-center lg:col-span-6">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="w-full max-w-[500px] rounded-[28px] border border-[#E8E5F0] bg-white/90 p-6 shadow-2xl shadow-[#171326]/[0.06] backdrop-blur-2xl sm:p-8 xl:p-9 dark:border-white/10 dark:bg-[#0D0A21]/80 dark:shadow-[0_24px_80px_rgba(0,0,0,0.55)]"
            >
              {/* Compact 3D Illustration Banner on Mobile / Tablet */}
              <div className="mb-4 flex justify-center lg:hidden">
                <MotionIllustration
                  src={mobileArtwork.src}
                  alt={mobileArtwork.alt}
                  preset={mobileArtwork.preset}
                  lazy={false}
                  className="h-28 w-28 sm:h-32 sm:w-32"
                />
              </div>

              <div className="mb-5 text-center sm:text-left">
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[#171326] dark:text-white">
                  {title}
                </h2>
                {subtitle && (
                  <p className="mt-1.5 text-sm text-[#6B667A] dark:text-slate-400">
                    {subtitle}
                  </p>
                )}
              </div>

              {children}
            </motion.div>
          </section>
        </div>
      </main>
    </div>
  );
}
