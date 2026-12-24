import { ChevronDown } from 'lucide-react';
import { HTTP_METHODS } from '@/data/explorerData';
import { cn } from '@/utils/cn';

const METHOD_COLOR = {
  GET: 'text-emerald-700',
  POST: 'text-violet-700',
  PUT: 'text-sky-700',
  PATCH: 'text-amber-700',
  DELETE: 'text-rose-700',
};

export function RequestMethodSelector({ value, onChange, className }) {
  return (
    <div className={cn('relative shrink-0', className)}>
      <select
        aria-label="HTTP request method"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          'h-10 w-[112px] appearance-none rounded-[10px] border border-silver-200 bg-silver-50 pl-3.5 pr-8 font-mono text-xs font-bold tracking-wide',
          'transition-colors hover:border-silver-300 focus:border-violet-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20',
          METHOD_COLOR[value] || 'text-navy-900'
        )}
      >
        {HTTP_METHODS.map((method) => (
          <option key={method} value={method} className="font-mono font-bold text-navy-900">
            {method}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-silver-500"
        aria-hidden="true"
      />
    </div>
  );
}

export default RequestMethodSelector;
