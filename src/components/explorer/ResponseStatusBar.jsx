import { Clock, HardDrive, Sparkles } from 'lucide-react';
import { formatLatency } from '@/utils/formatters';
import { cn } from '@/utils/cn';

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(2)} KB`;
}

export function ResponseStatusBar({ response }) {
  const isSuccess = response.status >= 200 && response.status < 300;
  const isClientErr = response.status >= 400 && response.status < 500;
  const isServerErr = response.status >= 500 || response.state === 'timeout';

  const statusClasses = isSuccess
    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
    : isClientErr
      ? 'bg-amber-50 text-amber-700 border-amber-200'
      : isServerErr
        ? 'bg-rose-50 text-rose-700 border-rose-200'
        : 'bg-rose-50 text-rose-700 border-rose-200';

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-silver-200 bg-silver-50/70 px-4 py-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-xs font-bold',
            statusClasses
          )}
        >
          {response.status > 0 ? response.status : 'ERR'} {response.statusText}
        </span>

        <span className="inline-flex items-center gap-1 text-xs font-medium text-navy-800 tabular-nums">
          <Clock className="h-3.5 w-3.5 text-silver-500" aria-hidden="true" />
          {formatLatency(response.durationMs)}
        </span>

        <span className="inline-flex items-center gap-1 text-xs font-medium text-navy-800 tabular-nums">
          <HardDrive className="h-3.5 w-3.5 text-silver-500" aria-hidden="true" />
          {formatBytes(response.sizeBytes)}
        </span>
      </div>

      {response.simulated && (
        <span className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          Simulated Mock Response
        </span>
      )}
    </div>
  );
}

export default ResponseStatusBar;
