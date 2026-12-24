import { cn } from '@/utils/cn';

const STATUS_STYLES = {
  excellent: {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200/90',
    dot: 'bg-emerald-500',
  },
  good: { badge: 'bg-sky-50 text-sky-700 border-sky-200/90', dot: 'bg-sky-500' },
  degraded: { badge: 'bg-amber-50 text-amber-700 border-amber-200/90', dot: 'bg-amber-500' },
  critical: { badge: 'bg-rose-50 text-rose-700 border-rose-200/90', dot: 'bg-rose-500' },
};

export function PerformanceStatusBadge({ status, size = 'sm', className }) {
  const key = String(status || 'Good').toLowerCase();
  const styles = STATUS_STYLES[key] || STATUS_STYLES.good;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap',
        size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs',
        styles.badge,
        className
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', styles.dot)} aria-hidden="true" />
      {status || 'Good'}
    </span>
  );
}

export default PerformanceStatusBadge;
