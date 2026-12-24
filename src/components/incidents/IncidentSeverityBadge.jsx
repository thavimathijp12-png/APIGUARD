import { cn } from '@/utils/cn';

const SEVERITY_STYLES = {
  critical: { badge: 'bg-rose-50 text-rose-700 border-rose-200/90', dot: 'bg-rose-500' },
  high: { badge: 'bg-orange-50 text-orange-700 border-orange-200/90', dot: 'bg-orange-500' },
  medium: { badge: 'bg-amber-50 text-amber-700 border-amber-200/90', dot: 'bg-amber-500' },
  low: { badge: 'bg-sky-50 text-sky-700 border-sky-200/90', dot: 'bg-sky-500' },
};

export function IncidentSeverityBadge({ severity, size = 'sm', className }) {
  const key = String(severity || 'Medium').toLowerCase();
  const styles = SEVERITY_STYLES[key] || SEVERITY_STYLES.medium;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap',
        size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs',
        styles.badge,
        className
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', styles.dot)} aria-hidden="true" />
      {severity || 'Medium'}
    </span>
  );
}

export default IncidentSeverityBadge;
