import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Sun, Moon } from 'lucide-react';
import BrandLogo from '../ui/BrandLogo';
import MagneticButton from '../landing/MagneticButton';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { label: 'Home', to: '/' },
  { label: 'Features', to: '/features' },
  { label: 'How It Works', to: '/#how-it-works', hash: 'how-it-works' },
  { label: 'Pricing', to: '/pricing' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Contact', to: '/contact' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (item, e) => {
    setMobileOpen(false);
    if (item.hash) {
      e.preventDefault();
      if (location.pathname === '/') {
        document.getElementById(item.hash)?.scrollIntoView({ behavior: 'smooth' });
      } else {
        navigate('/');
        setTimeout(() => {
          document.getElementById(item.hash)?.scrollIntoView({ behavior: 'smooth' });
        }, 250);
      }
    }
  };

  return (
    <>
      <motion.header
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className={`sticky top-4 z-30 mx-auto w-[min(1160px,calc(100%-1.5rem))] rounded-full border px-5 sm:px-6 py-3 backdrop-blur-xl transition-all duration-300 ${
          scrolled
            ? 'border-[#E8E5F0] bg-white/95 dark:border-white/15 dark:bg-[#160d24]/90 shadow-[0_8px_32px_rgba(23,19,38,0.08)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.6)]'
            : 'border-[#E8E5F0]/80 bg-white/80 dark:border-white/10 dark:bg-[#160d24]/65'
        }`}
      >
        <div className="flex items-center gap-4 lg:gap-6">
          {/* Logo */}
          <Link to="/" className="flex items-center transition-opacity hover:opacity-90 shrink-0">
            <BrandLogo variant="full" size="sm" surface="auto" />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden flex-1 items-center justify-center gap-5 lg:gap-7 text-sm font-medium text-[#6B667A] dark:text-slate-300 lg:flex">
            {navItems.map((item) => {
              const isActive = !item.hash && location.pathname === item.to;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={(e) => handleNavClick(item, e)}
                  className={`relative whitespace-nowrap transition-colors duration-200 hover:text-[#6D4AFF] dark:hover:text-white after:absolute after:-bottom-0.5 after:left-0 after:h-px after:bg-[#6D4AFF] dark:after:bg-yellow-400 after:transition-all after:duration-300 ${
                    isActive
                      ? 'text-[#6D4AFF] dark:text-white font-semibold after:w-full'
                      : 'after:w-0 hover:after:w-full'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Controls */}
          <div className="ml-auto hidden items-center gap-3 lg:flex shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F8F7FF] border border-[#E8E5F0] text-[#6D4AFF] hover:bg-[#F0EBFF] dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {user ? (
              <Link to="/dashboard">
                <MagneticButton type="button" variant="primary" className="px-5 py-2.5 text-sm">
                  Go to Dashboard
                </MagneticButton>
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-medium text-[#171326] hover:text-[#6D4AFF] dark:text-slate-300 dark:hover:text-white transition-colors whitespace-nowrap px-1"
                >
                  Login
                </Link>
                <Link to="/register">
                  <MagneticButton type="button" variant="primary" className="px-5 py-2.5 text-sm">
                    Get Started
                  </MagneticButton>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Actions */}
          <div className="ml-auto flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F8F7FF] border border-[#E8E5F0] text-[#6D4AFF] dark:border-white/10 dark:bg-white/5 dark:text-slate-300 transition-colors"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              id="navbar-mobile-toggle"
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E8E5F0] bg-[#F8F7FF] text-[#6D4AFF] dark:border-white/10 dark:bg-white/5 dark:text-slate-300 transition-colors"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-x-4 top-20 z-20 rounded-[28px] border border-[#E8E5F0] bg-white/95 p-6 shadow-xl shadow-[#171326]/10 backdrop-blur-xl dark:border-white/10 dark:bg-[#160d24]/95 dark:shadow-[0_32px_80px_rgba(0,0,0,0.65)] lg:hidden"
          >
            <nav className="flex flex-col gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={(e) => handleNavClick(item, e)}
                  className="rounded-2xl px-4 py-3 text-sm font-medium text-[#171326] hover:bg-[#F8F7FF] hover:text-[#6D4AFF] dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="mt-5 flex flex-col gap-3 border-t border-[#E8E5F0] dark:border-white/10 pt-5">
              {user ? (
                <Link to="/dashboard" onClick={() => setMobileOpen(false)}>
                  <MagneticButton type="button" variant="primary" className="w-full">
                    Go to Dashboard
                  </MagneticButton>
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="text-center text-sm font-medium text-[#171326] hover:text-[#6D4AFF] dark:text-slate-300 dark:hover:text-white py-1 transition-colors"
                  >
                    Login
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)}>
                    <MagneticButton type="button" variant="primary" className="w-full">
                      Get Started
                    </MagneticButton>
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
