import { motion } from 'framer-motion';
import clsx from 'clsx';
import { Loader2 } from 'lucide-react';

export default function Button({ 
  variant = 'primary', 
  size = 'md', 
  loading = false, 
  disabled = false, 
  children, 
  className = '', 
  ...props 
}) {
  const base = 'relative inline-flex items-center justify-center gap-2 font-bold transition-all duration-200 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D4AFF] dark:focus-visible:outline-yellow-400 overflow-hidden';
  
  const variants = {
    // Light mode: Primary fintech purple. Dark mode: Bright yellow.
    primary: 'bg-[#6D4AFF] text-white shadow-lg shadow-[#6D4AFF]/20 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#6D4AFF]/30 hover:bg-[#5B38EB] dark:bg-yellow-400 dark:text-slate-950 dark:shadow-yellow-400/20 dark:hover:shadow-yellow-400/30 dark:hover:bg-yellow-300 disabled:bg-[#E8E5F0] disabled:text-[#B8B4C2] dark:disabled:bg-slate-800 dark:disabled:text-slate-700 disabled:hover:translate-y-0 disabled:hover:shadow-none disabled:shadow-none',
    
    // Light mode: Clean white outline with lavender hover. Dark mode: glass outline.
    secondary: 'border border-[#E8E5F0] bg-white text-[#171326] hover:border-[#6D4AFF]/50 hover:bg-[#F8F7FF] hover:text-[#6D4AFF] dark:border-slate-700 dark:bg-slate-900/50 dark:text-white dark:hover:border-slate-500 dark:hover:bg-slate-800 disabled:bg-[#F5F6FA] disabled:text-[#B8B4C2] disabled:border-[#E8E5F0] dark:disabled:bg-slate-900 dark:disabled:text-slate-700 dark:disabled:border-slate-800',
    
    // Ghost
    ghost: 'text-[#6B667A] hover:text-[#171326] hover:bg-[#F8F7FF] dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/10 disabled:text-[#B8B4C2] disabled:hover:bg-transparent dark:disabled:text-slate-700 dark:disabled:hover:bg-transparent',
  };
  
  const sizes = {
    sm: 'px-4 py-2 text-sm rounded-full',
    md: 'px-6 py-3 text-base rounded-full',
    lg: 'px-8 py-4 text-lg rounded-full',
  };

  const isDisabled = disabled || loading;

  return (
    <motion.button
      whileHover={isDisabled ? {} : { scale: 1.02 }}
      whileTap={isDisabled ? {} : { scale: 0.98 }}
      disabled={isDisabled}
      className={clsx(base, variants[variant], sizes[size], isDisabled && 'cursor-not-allowed opacity-80', className)}
      {...props}
    >
      <span className={clsx(loading && 'opacity-0', 'flex items-center gap-2')}>
        {children}
      </span>
      {loading && (
        <span className="absolute inset-0 flex items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin" />
        </span>
      )}
    </motion.button>
  );
}
