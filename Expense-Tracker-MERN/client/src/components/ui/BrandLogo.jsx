import clsx from 'clsx';
import logoMark from '../../assets/logo-mark.png';
import logoFullDark from '../../assets/logo-full-dark.png';
import logoFullLight from '../../assets/logo-full-light.png';
import { BRAND } from '../../config/brand';

const SIZE_CLASSES = {
  sm: {
    icon: 'h-8 w-8',
    gap: 'gap-2',
    title: 'text-base sm:text-lg leading-none',
    tagline: 'text-[9px] tracking-[0.14em]',
    full: 'h-8 sm:h-9 w-auto max-w-[190px]',
  },
  md: {
    icon: 'h-9 w-9',
    gap: 'gap-2.5',
    title: 'text-xl leading-none',
    tagline: 'text-[10px] tracking-[0.16em]',
    full: 'h-9 sm:h-11 w-auto max-w-[230px]',
  },
  lg: {
    icon: 'h-11 w-11',
    gap: 'gap-3',
    title: 'text-[21px] leading-none',
    tagline: 'text-[10px] tracking-[0.16em]',
    full: 'h-11 sm:h-12 w-auto max-w-[270px]',
  },
  xl: {
    icon: 'h-12 w-12',
    gap: 'gap-3.5',
    title: 'text-2xl sm:text-3xl leading-none',
    tagline: 'text-[11px] tracking-[0.18em]',
    full: 'h-12 sm:h-16 w-auto max-w-[310px]',
  },
};

const SURFACE_CLASSES = {
  auto: {
    main: 'text-[#171326] dark:text-white',
    region: 'text-amber-500 dark:text-yellow-400',
    tagline: 'text-[#6B667A] dark:text-slate-400',
  },
  dark: {
    main: 'text-white',
    region: 'text-yellow-400',
    tagline: 'text-[#F0EBFF]/80 dark:text-fintech-muted',
  },
  light: {
    main: 'text-[#171326]',
    region: 'text-amber-500',
    tagline: 'text-[#6B667A]',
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
      <span className={clsx('inline-flex shrink-0 items-center select-none', className)}>
        {surface === 'light' && (
          <img
            src={logoFullLight}
            alt={BRAND.name}
            className={clsx('object-contain', sizes.full)}
            draggable="false"
          />
        )}
        {surface === 'dark' && (
          <img
            src={logoFullDark}
            alt={BRAND.name}
            className={clsx('object-contain', sizes.full)}
            draggable="false"
          />
        )}
        {surface === 'auto' && (
          <>
            <img
              src={logoFullLight}
              alt={BRAND.name}
              className={clsx('block dark:hidden object-contain', sizes.full)}
              draggable="false"
            />
            <img
              src={logoFullDark}
              alt={BRAND.name}
              className={clsx('hidden dark:block object-contain', sizes.full)}
              draggable="false"
            />
          </>
        )}
      </span>
    );
  }

  return (
    <span className={clsx('inline-flex items-center select-none shrink-0', sizes.gap, className)}>
      <span
        className={clsx(
          'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[22%]',
          'shadow-md shadow-[#6D4AFF]/15 dark:shadow-violet-500/20',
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
