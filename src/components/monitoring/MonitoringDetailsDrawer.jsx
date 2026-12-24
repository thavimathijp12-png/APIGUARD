import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, BarChart3, Pause, Pencil, Play, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/common';
import { ApiMethodBadge, EnvironmentBadge } from '@/components/registry';
import { MonitoringStatusBadge } from './MonitoringStatusBadge';
import { formatLatency, formatRelativeTime } from '@/utils/formatters';

export function MonitoringDetailsDrawer({
  api,
  history = [],
  isOpen,
  onClose,
  onToggleMonitoring,
  onEditConfig,
}) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const apiHistory = api
    ? history.filter((h) => h.endpoint === api.url || h.apiName === api.name).slice(0, 5)
    : [];

  return (
    <AnimatePresence>
      {isOpen && api && (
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
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <ApiMethodBadge method={api.method} size="xs" />
                  <EnvironmentBadge environment={api.environment} size="xs" />
                  <MonitoringStatusBadge status={api.healthStatus} size="xs" />
                  <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 border border-violet-200 px-2 py-0.5 text-[10px] font-bold text-violet-700">
                    <Sparkles className="h-3 w-3" /> MOCK DATA
                  </span>
                </div>
                <h2 className="mt-2 text-lg font-bold text-navy-900">{api.name}</h2>
                <p className="mt-0.5 truncate font-mono text-[11px] text-silver-600">{api.url}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close details drawer"
                className="rounded-lg p-1.5 text-silver-500 hover:bg-silver-200/70 hover:text-navy-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 custom-scrollbar">
              {/* Telemetry Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-silver-200 bg-white p-3">
                  <p className="text-[10px] font-medium text-silver-600">Uptime (7d)</p>
                  <p className="mt-1 text-lg font-bold text-emerald-700 tabular-nums">
                    {api.uptimePercent.toFixed(2)}%
                  </p>
                </div>
                <div className="rounded-xl border border-silver-200 bg-white p-3">
                  <p className="text-[10px] font-medium text-silver-600">Avg Latency</p>
                  <p className="mt-1 text-lg font-bold text-navy-900 tabular-nums">
                    {api.avgResponseTimeMs ? formatLatency(api.avgResponseTimeMs) : '—'}
                  </p>
                </div>
                <div className="rounded-xl border border-silver-200 bg-white p-3">
                  <p className="text-[10px] font-medium text-silver-600">P95 Latency</p>
                  <p className="mt-1 text-lg font-bold text-violet-700 tabular-nums">
                    {api.p95ResponseTimeMs ? formatLatency(api.p95ResponseTimeMs) : '—'}
                  </p>
                </div>
                <div className="rounded-xl border border-silver-200 bg-silver-50/50 p-3">
                  <p className="text-[10px] font-medium text-silver-600">Min Latency</p>
                  <p className="mt-1 text-sm font-bold text-navy-900 tabular-nums">
                    {api.minResponseTimeMs ? formatLatency(api.minResponseTimeMs) : '—'}
                  </p>
                </div>
                <div className="rounded-xl border border-silver-200 bg-silver-50/50 p-3">
                  <p className="text-[10px] font-medium text-silver-600">Max Latency</p>
                  <p className="mt-1 text-sm font-bold text-navy-900 tabular-nums">
                    {api.maxResponseTimeMs ? formatLatency(api.maxResponseTimeMs) : '—'}
                  </p>
                </div>
                <div className="rounded-xl border border-silver-200 bg-silver-50/50 p-3">
                  <p className="text-[10px] font-medium text-silver-600">Interval</p>
                  <p className="mt-1 text-sm font-bold text-navy-900">Every {api.checkInterval}</p>
                </div>
              </div>

              {/* Configuration Summary */}
              <div className="rounded-xl border border-silver-200 divide-y divide-silver-100 text-xs overflow-hidden">
                <div className="flex justify-between px-4 py-2.5 bg-white">
                  <span className="text-silver-600">Last Successful Check</span>
                  <span className="font-medium text-navy-900">
                    {api.lastSuccessAt ? formatRelativeTime(api.lastSuccessAt) : '—'}
                  </span>
                </div>
                <div className="flex justify-between px-4 py-2.5 bg-silver-50/40">
                  <span className="text-silver-600">Last Failed Check</span>
                  <span className="font-medium text-navy-900">
                    {api.lastFailureAt ? formatRelativeTime(api.lastFailureAt) : 'None'}
                  </span>
                </div>
                <div className="flex justify-between px-4 py-2.5 bg-white">
                  <span className="text-silver-600">Expected Status Code</span>
                  <span className="font-mono font-semibold text-navy-900">
                    HTTP {api.expectedStatusCode}
                  </span>
                </div>
                <div className="flex justify-between px-4 py-2.5 bg-silver-50/40">
                  <span className="text-silver-600">Request Timeout</span>
                  <span className="font-mono font-semibold text-navy-900">
                    {formatLatency(api.requestTimeoutMs)}
                  </span>
                </div>
                <div className="flex justify-between px-4 py-2.5 bg-white">
                  <span className="text-silver-600">Retry Count / Alert Threshold</span>
                  <span className="font-mono font-semibold text-navy-900">
                    {api.retryCount} retries · {api.alertThresholdMs} ms
                  </span>
                </div>
              </div>

              {/* Navigation Links */}
              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={AlertTriangle}
                  onClick={() => navigate('/incidents')}
                >
                  View Incidents
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={BarChart3}
                  onClick={() => navigate('/analytics')}
                >
                  Historical Performance
                </Button>
              </div>

              {/* Recent Check History */}
              <div>
                <h3 className="text-xs font-bold text-navy-900 mb-2">Recent Check History</h3>
                {apiHistory.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-silver-300 py-6 text-center text-xs text-silver-500">
                    No recent checks recorded for this endpoint.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {apiHistory.map((chk) => (
                      <div
                        key={chk.id}
                        className="rounded-xl border border-silver-200 bg-white p-3 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono font-semibold text-navy-800">{chk.id}</span>
                          <MonitoringStatusBadge status={chk.result} size="xs" />
                        </div>
                        <div className="mt-1 flex items-center justify-between text-[11px] text-silver-600">
                          <span>
                            HTTP {chk.statusCode} · {formatLatency(chk.responseTimeMs)}
                          </span>
                          <span>{formatRelativeTime(chk.timestamp)}</span>
                        </div>
                        {chk.errorMessage && (
                          <p className="mt-1 text-[11px] text-rose-600">{chk.errorMessage}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-silver-200 bg-silver-50/70 px-6 py-4">
              <Button
                variant={api.monitoringEnabled ? 'secondary' : 'primary'}
                size="sm"
                leftIcon={api.monitoringEnabled ? Pause : Play}
                onClick={() => onToggleMonitoring(api)}
              >
                {api.monitoringEnabled ? 'Pause Monitoring' : 'Resume Monitoring'}
              </Button>
              <Button
                variant="primary"
                size="sm"
                leftIcon={Pencil}
                onClick={() => onEditConfig(api)}
              >
                Edit Configuration
              </Button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

export default MonitoringDetailsDrawer;
