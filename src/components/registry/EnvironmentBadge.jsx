import { cn } from '@/utils/cn';

const ENVIRONMENT_STYLES = {
  development: {
    badge: 'bg-sky-50 text-sky-700 border-sky-200/90',
    dot: 'bg-sky-500',
  },
  testing: {
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200/90',
    dot: 'bg-indigo-500',
  },
  staging: {
    badge: 'bg-amber-50 text-amber-700 border-amber-200/90',
    dot: 'bg-amber-500',
  },
  production: {
    badge: 'bg-navy-50 text-navy-800 border-navy-200/90',
    dot: 'bg-navy-700',
  },
};

export function EnvironmentBadge({ environment, size = 'sm', dot = true, className }) {
  const key = String(environment || '').toLowerCase();
  const styles = ENVIRONMENT_STYLES[key] || {
    badge: 'bg-silver-100 text-silver-800 border-silver-200',
    dot: 'bg-silver-500',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap',
        size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs',
        styles.badge,
        className
      )}
    >
      {dot && (
        <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', styles.dot)} aria-hidden="true" />
      )}
      {environment}
    </span>
  );
}

export default EnvironmentBadge;
