import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Clock, Sparkles, X, XCircle } from 'lucide-react';
import { Button } from '@/components/common';
import { EnvironmentBadge } from '@/components/registry';
import { TestResultBadge } from './TestResultBadge';
import { formatLatency } from '@/utils/formatters';

function formatTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function TestExecutionDetails({ execution, isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && execution && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-navy-950/50 backdrop-blur-[2px]"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-silver-200 bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-silver-200 bg-silver-50/70 px-6 py-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-navy-800">{execution.id}</span>
                  <TestResultBadge result={execution.result} size="xs" />
                  <span className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-2 py-0.5 text-[10px] font-bold text-violet-700">
                    <Sparkles className="h-3 w-3" />
                    MOCK EXECUTION
                  </span>
                </div>
                <h2 className="mt-2 text-base font-bold text-navy-900">{execution.testName}</h2>
                <p className="mt-0.5 text-xs text-silver-600">{execution.suiteName}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close execution details"
                className="rounded-lg p-1.5 text-silver-500 hover:bg-silver-200/70 hover:text-navy-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 custom-scrollbar">
              {/* Metadata Grid */}
              <div className="rounded-xl border border-silver-200 divide-y divide-silver-100 overflow-hidden text-xs">
                <div className="flex items-center justify-between px-4 py-2.5 bg-white">
                  <span className="text-silver-600">API Endpoint</span>
                  <span
                    className="font-mono text-[11px] text-navy-900 max-w-[300px] truncate"
                    title={execution.apiEndpoint}
                  >
                    {execution.apiEndpoint}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-2.5 bg-silver-50/40">
                  <span className="text-silver-600">Environment</span>
                  <EnvironmentBadge environment={execution.environment} size="xs" />
                </div>
                <div className="flex items-center justify-between px-4 py-2.5 bg-white">
                  <span className="inline-flex items-center gap-1.5 text-silver-600">
                    <Clock className="h-3.5 w-3.5" /> Start Time
                  </span>
                  <span className="font-medium text-navy-900">
                    {formatTime(execution.startedAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-2.5 bg-silver-50/40">
                  <span className="text-silver-600">Duration</span>
                  <span className="font-mono font-semibold text-navy-900 tabular-nums">
                    {formatLatency(execution.durationMs)}
                  </span>
                </div>
              </div>

              {/* Error Details */}
              {execution.errorDetails && (
                <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <div>
                    <p className="font-semibold">Failure Details</p>
                    <p className="mt-0.5 leading-relaxed">{execution.errorDetails}</p>
                  </div>
                </div>
              )}

              {/* Assertion Results */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold text-navy-900">
                  Assertion-Level Results ({execution.assertionResults?.length ?? 0})
                </h3>
                <div className="space-y-2">
                  {(execution.assertionResults || []).map((ar, idx) => (
                    <div
                      key={`${ar.field}-${idx}`}
                      className="rounded-xl border border-silver-200 bg-white p-3.5 text-xs space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          {ar.passed ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                          ) : (
                            <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                          )}
                          <span className="font-mono font-semibold text-navy-900 truncate">
                            {ar.field}
                          </span>
                          <span className="rounded bg-violet-50 px-1.5 py-0.5 text-[10px] font-medium text-violet-700">
                            {ar.operator}
                          </span>
                        </div>
                        <TestResultBadge result={ar.passed ? 'Passed' : 'Failed'} size="xs" />
                      </div>
                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-silver-100 text-[11px]">
                        <div>
                          <span className="text-silver-500">Expected:</span>{' '}
                          <span className="font-mono font-medium text-navy-900">{ar.expected}</span>
                        </div>
                        <div>
                          <span className="text-silver-500">Actual (Mock):</span>{' '}
                          <span className="font-mono font-medium text-navy-900">{ar.actual}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end border-t border-silver-200 bg-silver-50/70 px-6 py-3.5">
              <Button variant="secondary" size="sm" onClick={onClose}>
                Close
              </Button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

export default TestExecutionDetails;
