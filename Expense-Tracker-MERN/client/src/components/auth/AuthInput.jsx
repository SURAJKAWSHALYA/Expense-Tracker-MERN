import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Eye, EyeOff } from 'lucide-react';
import clsx from 'clsx';

/**
 * Animated floating-label authentication input with gradient focus border,
 * accessible show/hide password toggle, and smooth validation feedback.
 */
export default function AuthInput({
  label,
  type = 'text',
  name,
  value = '',
  onChange,
  placeholder = '',
  error,
  icon: Icon,
  autoComplete,
  hint,
  className = '',
  ...props
}) {
  const [focused, setFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;
  const hasValue = value !== undefined && value !== null && String(value).length > 0;
  const isFloated = focused || hasValue;

  return (
    <div className={clsx('flex flex-col gap-1', className)}>
      <div className="relative">
        {/* Animated Gradient Focus Glow Aura */}
        <div
          aria-hidden="true"
          className={clsx(
            'pointer-events-none absolute -inset-[1px] rounded-2xl transition-opacity duration-300',
            error
              ? 'bg-gradient-to-r from-[#DC2626] via-rose-500 to-[#DC2626] opacity-75'
              : focused
                ? 'bg-gradient-to-r from-[#6D4AFF] via-[#8B5CF6] to-[#FACC15] dark:via-yellow-400 dark:to-fintech-accent opacity-95'
                : 'opacity-0'
          )}
        />

        {/* Input Surface */}
        <div
          className={clsx(
            'relative flex items-center rounded-2xl border bg-white/95 dark:bg-[#140b24]/95 transition-colors duration-200',
            error
              ? 'border-[#DC2626]/60'
              : focused
                ? 'border-transparent shadow-[0_6px_24px_rgba(109,74,255,0.14)] dark:shadow-[0_6px_24px_rgba(139,92,246,0.2)]'
                : 'border-[#E8E5F0] hover:border-[#6D4AFF]/45 dark:border-white/15 dark:hover:border-white/25'
          )}
        >
          {Icon && (
            <Icon
              size={17}
              aria-hidden="true"
              className={clsx(
                'pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors duration-200',
                error
                  ? 'text-[#DC2626] dark:text-red-400'
                  : focused
                    ? 'text-[#6D4AFF] dark:text-yellow-400'
                    : 'text-[#9691A3] dark:text-slate-500'
              )}
            />
          )}

          {/* Floating Label */}
          {label && (
            <label
              htmlFor={name}
              className={clsx(
                'pointer-events-none absolute origin-left transition-all duration-200 select-none',
                Icon ? 'left-10' : 'left-4',
                isFloated
                  ? 'top-1.5 text-[10px] font-bold uppercase tracking-wider'
                  : 'top-1/2 -translate-y-1/2 text-sm font-medium',
                error
                  ? 'text-[#DC2626] dark:text-red-400'
                  : focused
                    ? 'text-[#6D4AFF] dark:text-yellow-400'
                    : 'text-[#6B667A] dark:text-slate-400'
              )}
            >
              {label}
            </label>
          )}

          <input
            id={name}
            name={name}
            type={inputType}
            value={value}
            onChange={onChange}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={isFloated ? placeholder : ''}
            autoComplete={autoComplete}
            aria-invalid={Boolean(error)}
            className={clsx(
              'w-full rounded-2xl bg-transparent pt-5 pb-2 text-sm font-medium text-[#171326] dark:text-white placeholder:text-[#9691A3]/70 dark:placeholder:text-slate-500/70 outline-none transition-colors disabled:opacity-60 disabled:cursor-not-allowed',
              Icon ? 'pl-10' : 'pl-4',
              isPassword ? 'pr-11' : 'pr-4'
            )}
            {...props}
          />

          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-xl p-1.5 text-[#9691A3] transition-colors hover:bg-[#F8F7FF] hover:text-[#6D4AFF] dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-yellow-400"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          )}
        </div>
      </div>

      {/* Smooth Error & Optional Hint Feedback */}
      <AnimatePresence mode="wait">
        {error ? (
          <motion.p
            key="error"
            initial={shouldReduceMotion ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="pl-1 text-xs font-medium text-[#DC2626] dark:text-red-400"
          >
            {error}
          </motion.p>
        ) : hint ? (
          <motion.p
            key="hint"
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            className="pl-1 text-[11px] text-[#6B667A] dark:text-slate-400"
          >
            {hint}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
