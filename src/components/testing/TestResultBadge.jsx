import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';

const RESULT_STYLES = {
  passed: {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200/90',
    dot: 'bg-emerald-500',
  },
  failed: {
    badge: 'bg-rose-50 text-rose-700 border-rose-200/90',
    dot: 'bg-rose-500',
  },
  running: {
    badge: 'bg-violet-50 text-violet-700 border-violet-200/90',
    dot: 'bg-violet-500',
  },
  pending: {
    badge: 'bg-silver-100 text-silver-700 border-silver-200',
    dot: 'bg-silver-400',
  },
};

export function TestResultBadge({ result, size = 'sm', className }) {
  const key = String(result || 'Pending').toLowerCase();
  const styles = RESULT_STYLES[key] || RESULT_STYLES.pending;
  const isRunning = key === 'running';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap',
        size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs',
        styles.badge,
        className
      )}
    >
      {isRunning ? (
        <Loader2 className="h-3 w-3 animate-spin shrink-0" aria-hidden="true" />
      ) : (
        <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', styles.dot)} aria-hidden="true" />
      )}
      {result || 'Pending'}
    </span>
  );
}

export default TestResultBadge;
