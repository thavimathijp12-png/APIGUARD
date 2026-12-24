import { cn } from '@/utils/cn';

const STATUS_STYLES = {
  healthy: {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200/90',
    dot: 'bg-emerald-500',
  },
  degraded: {
    badge: 'bg-amber-50 text-amber-700 border-amber-200/90',
    dot: 'bg-amber-500',
  },
  failed: {
    badge: 'bg-rose-50 text-rose-700 border-rose-200/90',
    dot: 'bg-rose-500',
  },
  inactive: {
    badge: 'bg-silver-100 text-silver-700 border-silver-200',
    dot: 'bg-silver-400',
  },
};

export function ApiStatusBadge({ status, size = 'sm', className }) {
  const key = String(status || 'Inactive').toLowerCase();
  const styles = STATUS_STYLES[key] || STATUS_STYLES.inactive;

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
      {status}
    </span>
  );
}

export default ApiStatusBadge;
