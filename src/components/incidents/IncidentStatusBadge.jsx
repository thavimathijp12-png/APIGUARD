import { cn } from '@/utils/cn';

const STATUS_STYLES = {
  open: { badge: 'bg-rose-50 text-rose-700 border-rose-200/90', dot: 'bg-rose-500' },
  investigating: {
    badge: 'bg-violet-50 text-violet-700 border-violet-200/90',
    dot: 'bg-violet-500',
  },
  identified: { badge: 'bg-amber-50 text-amber-700 border-amber-200/90', dot: 'bg-amber-500' },
  monitoring: { badge: 'bg-sky-50 text-sky-700 border-sky-200/90', dot: 'bg-sky-500' },
  resolved: {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200/90',
    dot: 'bg-emerald-500',
  },
};

export function IncidentStatusBadge({ status, size = 'sm', className }) {
  const key = String(status || 'Open').toLowerCase();
  const styles = STATUS_STYLES[key] || STATUS_STYLES.open;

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
      {status || 'Open'}
    </span>
  );
}

export default IncidentStatusBadge;
