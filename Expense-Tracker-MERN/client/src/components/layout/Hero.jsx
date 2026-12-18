import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, FileText, Sparkles } from 'lucide-react';
import Button from '../ui/Button';
import BrandLogo from '../ui/BrandLogo';
import { BRAND } from '../../config/brand';
import { useAuth } from '../../context/AuthContext';

export default function Hero() {
  const navigate = useNavigate();
  const { activateDemoMode } = useAuth();
  const [demoLoading, setDemoLoading] = useState(false);

  const handleActivateDemo = async () => {
    if (demoLoading) return;
    setDemoLoading(true);
    try {
      await activateDemoMode();
      navigate('/dashboard');
    } catch {
      navigate('/login');
    } finally {
      setDemoLoading(false);
    }
  };
  const floatAnimation1 = {
    y: [0, -15, 0],
    rotate: [-2, 2, -2],
    transition: { duration: 6, repeat: Infinity, ease: 'easeInOut' }
  };
  
  const floatAnimation2 = {
    y: [0, 15, 0],
    rotate: [2, -2, 2],
    transition: { duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 1 }
  };
  
  const floatAnimation3 = {
    y: [0, -10, 0],
    rotate: [-1, 3, -1],
    transition: { duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }
  };

  return (
    <section
      id="home"
      className="relative mx-auto flex w-full max-w-7xl flex-col gap-16 px-6 pb-24 pt-10 md:px-8 lg:flex-row lg:items-center lg:justify-between lg:gap-20 lg:py-28"
    >
      {/* ── Left copy ── */}
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="flex max-w-2xl flex-col gap-8 relative z-10"
      >
        <div className="mb-2">
          <BrandLogo variant="compact" size="lg" surface="auto" showTagline />
        </div>

        <div className="space-y-5">
          <h1 className="max-w-[14ch] text-5xl font-bold tracking-tight text-[#171326] dark:text-white sm:text-6xl lg:text-[4.2rem] leading-[1.1] transition-colors">
            Take Control of Your{' '}
            <span className="bg-gradient-to-r from-[#6D4AFF] to-[#8B5CF6] dark:from-fuchsia-400 dark:to-cyan-400 bg-clip-text text-transparent drop-shadow-sm">
              Financial Future
            </span>
            <br />with {BRAND.name}
          </h1>
          <p className="max-w-xl text-lg leading-8 text-[#6B667A] dark:text-slate-300 transition-colors">
            Track, budget, and manage all your accounts from one elegant dashboard - built for financial clarity in Sri Lanka.
          </p>
        </div>

        {/* CTAs */}
        <div className="flex flex-wrap items-center gap-4 mt-2">
          <Link to="/register" className="rounded-full w-full sm:w-auto">
            <Button type="button" id="hero-get-started" className="w-full sm:w-auto">
              Get Started
            </Button>
          </Link>
          <button
            type="button"
            onClick={handleActivateDemo}
            disabled={demoLoading}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold border border-[#6D4AFF]/30 bg-white hover:bg-[#F8F7FF] text-[#6D4AFF] dark:border-fintech-accent/40 dark:bg-white/5 dark:hover:bg-white/10 dark:text-fintech-accent transition-all shadow-sm disabled:opacity-60"
          >
            <Sparkles size={16} />
            {demoLoading ? 'Activating Demo...' : 'Activate Demo Data'}
          </button>
        </div>
      </motion.div>

      {/* ── Right side - Floating glass cards ── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.2 }}
        className="relative mx-auto w-full max-w-md lg:max-w-[500px] h-[500px] flex items-center justify-center z-10"
      >
        {/* Glows */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[400px] h-[500px] bg-[#6D4AFF]/15 dark:bg-fuchsia-600/30 blur-[100px] rounded-full mix-blend-multiply dark:mix-blend-screen animate-pulse" />
          <div className="absolute w-[300px] h-[400px] bg-[#FACC15]/20 dark:bg-cyan-500/30 blur-[80px] rounded-full mix-blend-multiply dark:mix-blend-screen translate-x-12 translate-y-12" />
        </div>

        {/* Card 1: Total Balance */}
        <motion.div
          animate={floatAnimation1}
          className="absolute z-30 w-64 sm:w-72 rounded-[24px] border border-[#E8E5F0] dark:border-white/10 bg-white dark:bg-slate-900/60 p-5 sm:p-6 shadow-[0_18px_45px_rgba(23,19,38,0.08)] dark:shadow-2xl backdrop-blur-xl transition-colors"
          style={{ transform: 'rotate(-4deg)' }}
        >
          <p className="text-sm font-medium text-[#6D4AFF] dark:text-amber-500/90 tracking-wide">Total Balance</p>
          <p className="mt-2 text-3xl font-bold text-[#171326] dark:text-white tracking-tight">1,125,000 <span className="text-lg text-[#9691A3] font-normal">LKR</span></p>
          <div className="mt-5 flex gap-3">
            <button className="flex-1 flex justify-center items-center rounded-xl bg-[#F8F7FF] dark:bg-white/10 py-2.5 text-[#6D4AFF] dark:text-slate-300 hover:bg-[#F0EBFF] dark:hover:bg-white/20 transition border border-[#E8E5F0] dark:border-white/5">
              <Activity size={18} />
            </button>
            <button className="flex-1 flex justify-center items-center rounded-xl bg-[#F8F7FF] dark:bg-white/10 py-2.5 text-[#6D4AFF] dark:text-slate-300 hover:bg-[#F0EBFF] dark:hover:bg-white/20 transition border border-[#E8E5F0] dark:border-white/5">
              <FileText size={18} />
            </button>
          </div>
        </motion.div>

        {/* Card 2: Accounts */}
        <motion.div
          animate={floatAnimation2}
          className="absolute left-2 sm:left-0 top-6 sm:top-10 z-20 w-56 sm:w-64 sm:-translate-x-12 sm:-translate-y-8 rounded-[20px] border border-[#E8E5F0] dark:border-white/10 bg-white dark:bg-slate-800/80 p-4 sm:p-5 shadow-[0_18px_40px_rgba(23,19,38,0.07)] dark:shadow-2xl backdrop-blur-xl transition-colors"
          style={{ transform: 'rotate(-12deg) scale(0.9)' }}
        >
          <div className="flex justify-between items-center mb-4">
            <p className="text-xs font-semibold text-[#171326] dark:text-white">Accounts</p>
            <span className="text-[10px] font-semibold text-[#6D4AFF] dark:text-cyan-400">+ Add Account</span>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-end border-b border-[#E8E5F0] dark:border-white/10 pb-3">
              <div>
                <p className="text-xs text-[#171326] dark:text-white">Commercial Bank</p>
                <p className="text-[10px] text-[#6B667A] dark:text-slate-400">LKR - 40285</p>
              </div>
              <p className="text-sm font-semibold text-[#171326] dark:text-white">72,839.00</p>
            </div>
            <div className="flex justify-between items-end">
              <div>
                <p className="text-xs text-[#171326] dark:text-white">HNB</p>
                <p className="text-[10px] text-[#6B667A] dark:text-slate-400">LKR - 0024</p>
              </div>
              <p className="text-sm font-semibold text-[#171326] dark:text-white">15,235.50</p>
            </div>
          </div>
        </motion.div>

        {/* Card 3: Company Balance */}
        <motion.div
          animate={floatAnimation3}
          className="absolute right-2 sm:right-0 bottom-6 sm:bottom-10 z-20 w-56 sm:w-64 sm:translate-x-12 sm:translate-y-12 rounded-[20px] border border-[#E8E5F0] dark:border-white/10 bg-white dark:bg-slate-900/80 p-4 sm:p-5 shadow-[0_18px_40px_rgba(23,19,38,0.07)] dark:shadow-2xl backdrop-blur-xl transition-colors"
          style={{ transform: 'rotate(8deg)' }}
        >
          <p className="text-sm font-medium text-[#8B5CF6] dark:text-pink-400/90 tracking-wide">Company Balance</p>
          <p className="mt-2 text-2xl font-bold text-[#171326] dark:text-white tracking-tight">750,000 <span className="text-sm text-[#9691A3] font-normal">LKR</span></p>
          <div className="mt-4 flex gap-2">
            <button className="flex-1 flex justify-center items-center rounded-xl bg-[#F8F7FF] dark:bg-white/5 py-2 text-[#6D4AFF] dark:text-slate-300 hover:bg-[#F0EBFF] dark:hover:bg-white/10 transition">
              <Activity size={16} />
            </button>
            <button className="flex-1 flex justify-center items-center rounded-xl bg-[#F8F7FF] dark:bg-white/5 py-2 text-[#6D4AFF] dark:text-slate-300 hover:bg-[#F0EBFF] dark:hover:bg-white/10 transition">
              <FileText size={16} />
            </button>
          </div>
        </motion.div>
        
        {/* Faded Background Element */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          className="absolute bottom-10 sm:bottom-4 left-1/2 -translate-x-1/2 z-0 w-48 sm:w-60 rounded-[20px] bg-[#F8F7FF] dark:bg-white/5 p-4 backdrop-blur-sm border border-[#E8E5F0] dark:border-white/5 transition-colors"
          style={{ transform: 'rotate(-15deg) scale(0.85) translate(-20px, 40px)' }}
        >
           <div className="space-y-2 opacity-70">
             <div className="h-6 w-full rounded-md bg-[#F0EBFF] dark:bg-white/10"></div>
             <div className="h-6 w-full rounded-md bg-[#F0EBFF] dark:bg-white/10"></div>
             <div className="h-6 w-3/4 rounded-md bg-[#F0EBFF] dark:bg-white/10"></div>
           </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
