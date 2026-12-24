import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from './Button';
import { cn } from '@/utils/cn';

export function ErrorState({
  title = 'Unable to load data',
  description = 'Please check your connection or try again in a moment.',
  onRetry,
  className,
}) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center rounded-xl border border-rose-200/80 bg-rose-50/50 px-6 py-10 text-center',
        className
      )}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
        <AlertCircle className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="mt-3.5 text-sm font-semibold text-navy-900">{title}</h3>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-silver-700">{description}</p>
      {onRetry && (
        <Button
          variant="secondary"
          size="sm"
          leftIcon={RefreshCw}
          onClick={onRetry}
          className="mt-4"
        >
          Retry
        </Button>
      )}
    </div>
  );
}

export default ErrorState;
