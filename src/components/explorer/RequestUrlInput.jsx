import { cn } from '@/utils/cn';

export function RequestUrlInput({ value, onChange, error, onSubmit, className }) {
  return (
    <div className={cn('flex-1 min-w-0', className)}>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey || !e.shiftKey)) {
            e.preventDefault();
            onSubmit?.();
          }
        }}
        placeholder="https://api.apiguardian-demo.internal/v2/accounts"
        aria-label="Endpoint URL"
        aria-invalid={Boolean(error)}
        className={cn(
          'h-10 w-full rounded-[10px] border bg-white px-3.5 font-mono text-xs text-navy-900 placeholder:text-silver-500',
          'transition-colors focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20',
          error
            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
            : 'border-silver-200 hover:border-silver-300'
        )}
      />
    </div>
  );
}

export default RequestUrlInput;
