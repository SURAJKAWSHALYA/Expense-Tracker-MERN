import { useEffect, useState } from 'react';
import clsx from 'clsx';
import { getUserInitials, resolveAvatarUrl } from '../../utils/avatar';

const SIZE_MAP = {
  xs: 'h-7 w-7 text-[11px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-16 w-16 text-lg',
  xl: 'h-24 w-24 text-2xl',
};

export default function UserAvatar({
  user,
  src,
  size = 'sm',
  className = '',
  alt,
}) {
  const resolvedSrc = src ? resolveAvatarUrl(src) : resolveAvatarUrl(user?.profilePicture);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [resolvedSrc]);

  const sizeClass = SIZE_MAP[size] || SIZE_MAP.sm;
  const initials = getUserInitials(user);

  if (resolvedSrc && !imgError) {
    return (
      <img
        src={resolvedSrc}
        alt={alt || user?.fullName || 'User profile picture'}
        onError={() => setImgError(true)}
        className={clsx(
          'rounded-full object-cover shrink-0 bg-slate-200 dark:bg-white/10 ring-2 ring-indigo-500/20 dark:ring-white/15',
          sizeClass,
          className
        )}
      />
    );
  }

  return (
    <div
      aria-label={alt || user?.fullName || 'Default user avatar'}
      className={clsx(
        'rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 dark:from-fintech-accent dark:to-emerald-400',
        'flex items-center justify-center text-white dark:text-fintech-dark font-bold shadow-inner shrink-0 select-none',
        sizeClass,
        className
      )}
    >
      {initials}
    </div>
  );
}
