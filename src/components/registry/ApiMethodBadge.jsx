import { cn } from '@/utils/cn';

const METHOD_STYLES = {
  GET: 'bg-emerald-50 text-emerald-700 border-emerald-200/90',
  POST: 'bg-violet-50 text-violet-700 border-violet-200/90',
  PUT: 'bg-sky-50 text-sky-700 border-sky-200/90',
  PATCH: 'bg-amber-50 text-amber-700 border-amber-200/90',
  DELETE: 'bg-rose-50 text-rose-700 border-rose-200/90',
};

export function ApiMethodBadge({ method, size = 'sm', className }) {
  const normalized = String(method || 'GET').toUpperCase();
  const styles = METHOD_STYLES[normalized] || 'bg-silver-100 text-silver-800 border-silver-200';

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-md border font-mono font-semibold uppercase tracking-wide whitespace-nowrap',
        size === 'xs'
          ? 'min-w-[50px] px-1.5 py-0.5 text-[10px]'
          : 'min-w-[58px] px-2 py-0.5 text-[11px]',
        styles,
        className
      )}
    >
      {normalized}
    </span>
  );
}

export default ApiMethodBadge;
