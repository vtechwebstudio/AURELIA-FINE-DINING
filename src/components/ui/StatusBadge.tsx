import type { ReservationStatus } from '@/types/database';
import { cn } from '@/lib/utils';

const STATUS_STYLES: Record<ReservationStatus, string> = {
  pending: 'border-amber-600/35 bg-amber-50 text-amber-900',
  confirmed: 'border-emerald-700/30 bg-emerald-50 text-emerald-900',
  cancelled: 'border-rose-700/25 bg-rose-50 text-rose-900',
};

const DOT_STYLES: Record<ReservationStatus, string> = {
  pending: 'bg-amber-600',
  confirmed: 'bg-emerald-700',
  cancelled: 'bg-rose-700',
};

const LABELS: Record<ReservationStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  cancelled: 'Cancelled',
};

export function StatusBadge({
  status,
  className,
}: {
  status: ReservationStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 border px-2.5 py-1 text-[0.68rem] font-medium uppercase tracking-[0.14em]',
        STATUS_STYLES[status],
        className,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', DOT_STYLES[status])} aria-hidden="true" />
      {LABELS[status]}
    </span>
  );
}
