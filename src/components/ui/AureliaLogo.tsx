import { cn } from '@/lib/utils';

interface AureliaLogoProps {
  theme?: 'light' | 'dark';
  showSubtext?: boolean;
  className?: string;
}

export function AureliaLogo({
  theme = 'light',
  showSubtext = false,
  className,
}: AureliaLogoProps) {
  const isLight = theme === 'light';

  return (
    <span className={cn('inline-flex items-center gap-3 select-none', className)}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1.5"
          y="1.5"
          width="37"
          height="37"
          stroke="#C6A15B"
          strokeWidth="1"
          strokeOpacity="0.8"
        />
        <path
          d="M20 8L30 31M20 8L10 31M13.5 24H26.5"
          stroke="#C6A15B"
          strokeWidth="1.4"
          strokeLinecap="square"
        />
        <circle
          cx="20"
          cy="8"
          r="1.3"
          fill={isLight ? '#F5F0E8' : '#171717'}
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-serif text-xl font-medium uppercase tracking-[0.28em] sm:text-[1.35rem]',
            isLight ? 'text-white' : 'text-charcoal',
          )}
        >
          Aurelia
        </span>
        {showSubtext && (
          <span
            className={cn(
              'mt-1 text-[0.58rem] uppercase tracking-[0.34em]',
              isLight ? 'text-gold/90' : 'text-gold-dark',
            )}
          >
            Fine Dining
          </span>
        )}
      </span>
    </span>
  );
}
