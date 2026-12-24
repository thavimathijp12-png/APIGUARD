import { CheckCircle2, Loader2, Square, XCircle } from 'lucide-react';
import { Button } from '@/components/common';

export function TestExecutionPanel({ state, onStop, onDismiss }) {
  if (!state) return null;

  const progress =
    state.total > 0 ? Math.round((state.completed / state.total) * 100) : 0;

  return (
    <div className="surface-card border-violet-200 bg-violet-50/40 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {state.isRunning ? (
            <Loader2 className="h-5 w-5 shrink-0 animate-spin text-violet-600" />
          ) : state.failed > 0 ? (
            <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
          ) : (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xs font-bold text-navy-900 truncate">
                {state.title}
              </h3>
              <span className="rounded-full border border-violet-200 bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-700">
                MOCK EXECUTION
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-silver-700">
              {state.isRunning
                ? `Executing simulated check ${Math.min(state.completed + 1, state.total)} of ${state.total}...`
                : state.stopped
                  ? `Stopped after ${state.completed} of ${state.total} simulated checks.`
                  : `Completed ${state.completed}/${state.total} checks · ${state.passed} passed, ${state.failed} failed.`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {state.isRunning ? (
            <Button variant="danger" size="sm" leftIcon={Square} onClick={onStop}>
              Stop Execution
            </Button>
          ) : (
            <Button variant="secondary" size="sm" onClick={onDismiss}>
              Dismiss
            </Button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-silver-200/80">
        <div
          className={
            state.failed > 0 && !state.isRunning
              ? 'h-full bg-rose-500 transition-all duration-200'
              : 'h-full bg-violet-600 transition-all duration-200'
          }
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

export default TestExecutionPanel;
