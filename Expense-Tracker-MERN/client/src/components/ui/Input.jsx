import { useState } from 'react';
import clsx from 'clsx';
import { Eye, EyeOff } from 'lucide-react';

export default function Input({
  label,
  type = 'text',
  name,
  value,
  onChange,
  placeholder,
  error,
  icon: Icon,
  rightElement,
  autoComplete,
  className = '',
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className={clsx('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={name} className="text-xs font-semibold uppercase tracking-wider text-[#6B667A] dark:text-slate-300">
          {label}
        </label>
      )}
      <div className="group relative">
        {Icon && (
          <Icon
            size={17}
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9691A3] transition-colors group-focus-within:text-[#6D4AFF] dark:text-slate-500 dark:group-focus-within:text-yellow-400"
          />
        )}

        <input
          id={name}
          name={name}
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={clsx(
            'w-full rounded-xl border bg-white py-3 text-sm text-[#171326] placeholder:text-[#9691A3] transition-all duration-200 outline-none focus:ring-2 focus:ring-offset-1 focus:ring-offset-white dark:focus:ring-offset-[#0D0A21] dark:bg-white/[0.04] dark:text-white dark:placeholder:text-slate-500',
            Icon ? 'pl-10 pr-4' : 'px-4',
            error
              ? 'border-[#DC2626]/60 focus:border-[#DC2626] focus:ring-[#DC2626]/20'
              : 'border-[#E8E5F0] hover:border-[#6D4AFF]/45 focus:border-[#6D4AFF] focus:ring-[#6D4AFF]/20 dark:border-white/10 dark:hover:border-white/25 dark:focus:border-yellow-400 dark:focus:ring-yellow-400/20',
            (isPassword || rightElement) && 'pr-11'
          )}
          {...props}
        />

        {isPassword && !rightElement && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#9691A3] transition hover:bg-[#F8F7FF] hover:text-[#171326] dark:hover:bg-white/10 dark:hover:text-white"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        )}

        {rightElement && !isPassword && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {rightElement}
          </div>
        )}
      </div>

      {error && (
        <p className="mt-0.5 text-xs font-medium text-[#DC2626] dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
