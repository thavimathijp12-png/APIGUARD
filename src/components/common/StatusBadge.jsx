import { cn } from '@/utils/cn';

const STATUS_STYLES = {
  healthy: {
    bg: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    dot: 'bg-emerald-500',
  },
  passed: {
    bg: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    dot: 'bg-emerald-500',
  },
  resolved: {
    bg: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    dot: 'bg-emerald-500',
  },
  degraded: {
    bg: 'bg-amber-50 text-amber-700 border-amber-200/80',
    dot: 'bg-amber-500',
  },
  warning: {
    bg: 'bg-amber-50 text-amber-700 border-amber-200/80',
    dot: 'bg-amber-500',
  },
  medium: {
    bg: 'bg-amber-50 text-amber-700 border-amber-200/80',
    dot: 'bg-amber-500',
  },
  monitoring: {
    bg: 'bg-violet-50 text-violet-700 border-violet-200/80',
    dot: 'bg-violet-500',
  },
  investigating: {
    bg: 'bg-violet-50 text-violet-700 border-violet-200/80',
    dot: 'bg-violet-500',
  },
  failed: {
    bg: 'bg-rose-50 text-rose-700 border-rose-200/80',
    dot: 'bg-rose-500',
  },
  critical: {
    bg: 'bg-rose-50 text-rose-700 border-rose-200/80',
    dot: 'bg-rose-500',
  },
  high: {
    bg: 'bg-orange-50 text-orange-700 border-orange-200/80',
    dot: 'bg-orange-500',
  },
  open: {
    bg: 'bg-rose-50 text-rose-700 border-rose-200/80',
    dot: 'bg-rose-500',
  },
  production: {
    bg: 'bg-navy-50 text-navy-800 border-navy-200/80',
    dot: 'bg-navy-700',
  },
  staging: {
    bg: 'bg-silver-100 text-silver-800 border-silver-200',
    dot: 'bg-silver-500',
  },
  info: {
    bg: 'bg-sky-50 text-sky-700 border-sky-200/80',
    dot: 'bg-sky-500',
  },
};

export function StatusBadge({ status, label, dot = true, size = 'sm', className }) {
  const key = String(status || '').toLowerCase();
  const styles = STATUS_STYLES[key] || {
    bg: 'bg-silver-100 text-silver-800 border-silver-200',
    dot: 'bg-silver-500',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap',
        size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs',
        styles.bg,
        className
      )}
    >
      {dot && (
        <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', styles.dot)} aria-hidden="true" />
      )}
      {label || status}
    </span>
  );
}

export default StatusBadge;
