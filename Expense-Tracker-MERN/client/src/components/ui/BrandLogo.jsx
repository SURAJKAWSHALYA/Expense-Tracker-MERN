import clsx from 'clsx';
import logoMark from '../../assets/logo-mark.png';
import logoFull from '../../assets/logo-full.png';
import { BRAND } from '../../config/brand';

const SIZE_CLASSES = {
  sm: {
    icon: 'h-8 w-8',
    gap: 'gap-2',
    title: 'text-base sm:text-lg leading-none',
    tagline: 'text-[9px] tracking-[0.14em]',
    full: 'w-[156px]',
  },
  md: {
    icon: 'h-9 w-9',
    gap: 'gap-2.5',
    title: 'text-xl leading-none',
    tagline: 'text-[10px] tracking-[0.16em]',
    full: 'w-[190px]',
  },
  lg: {
    icon: 'h-11 w-11',
    gap: 'gap-3',
    title: 'text-[21px] leading-none',
    tagline: 'text-[10px] tracking-[0.16em]',
    full: 'w-[208px]',
  },
  xl: {
    icon: 'h-12 w-12',
    gap: 'gap-3.5',
    title: 'text-2xl sm:text-3xl leading-none',
    tagline: 'text-[11px] tracking-[0.18em]',
    full: 'w-[230px] sm:w-[260px]',
  },
};

const SURFACE_CLASSES = {
  auto: {
    main: 'text-slate-950 dark:text-white',
    region: 'text-amber-500 dark:text-yellow-400',
    tagline: 'text-slate-500 dark:text-slate-400',
  },
  dark: {
    main: 'text-white',
    region: 'text-yellow-400',
    tagline: 'text-indigo-200/80 dark:text-fintech-muted',
  },
  light: {
    main: 'text-slate-950',
    region: 'text-amber-500',
    tagline: 'text-slate-500',
  },
};

export default function BrandLogo({
  variant = 'compact',
  size = 'md',
  surface = 'auto',
  showText = true,
  showTagline = false,
  className = '',
  iconClassName = '',
}) {
  const sizes = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const palette = SURFACE_CLASSES[surface] || SURFACE_CLASSES.auto;

  if (variant === 'full') {
    return (
      <span
        className={clsx(
          'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#0c0918] px-3 py-2 select-none',
          'shadow-lg shadow-indigo-950/20 dark:shadow-black/40',
          'ring-1 ring-slate-900/10 dark:ring-white/10',
          sizes.full,
          className
        )}
      >
        <img
          src={logoFull}
          alt={BRAND.name}
          className="h-auto w-full object-contain"
          draggable="false"
        />
      </span>
    );
  }

  return (
    <span className={clsx('inline-flex items-center select-none shrink-0', sizes.gap, className)}>
      <span
        className={clsx(
          'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[22%] bg-[#0c0918]',
          'shadow-md shadow-indigo-950/25 dark:shadow-violet-500/20',
          'ring-1 ring-amber-500/45 dark:ring-white/15',
          sizes.icon,
          iconClassName
        )}
      >
        <img
          src={logoMark}
          alt={`${BRAND.name} logo`}
          className="h-full w-full object-cover"
          draggable="false"
        />
      </span>

      {showText && (
        <span className="flex flex-col">
          <span
            className={clsx(
              'inline-flex items-baseline gap-1.5 whitespace-nowrap font-extrabold tracking-tight transition-colors',
              sizes.title
            )}
          >
            <span className={palette.main}>
              {BRAND.namePrefix}
              {BRAND.nameMiddle}
            </span>
            <span className={palette.region}>{BRAND.nameRegion}</span>
          </span>
          {showTagline && (
            <span
              className={clsx(
                'mt-1 whitespace-nowrap font-semibold uppercase leading-none transition-colors',
                sizes.tagline,
                palette.tagline
              )}
            >
              {BRAND.tagline}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
