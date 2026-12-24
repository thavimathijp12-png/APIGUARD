import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Calendar,
  Check,
  Clock,
  Copy,
  Gauge,
  Pencil,
  Power,
  ShieldCheck,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { Button } from '@/components/common';
import { ApiMethodBadge } from './ApiMethodBadge';
import { EnvironmentBadge } from './EnvironmentBadge';
import { ApiStatusBadge } from './ApiStatusBadge';
import { formatLatency, formatRelativeTime } from '@/utils/formatters';
import { cn } from '@/utils/cn';

function formatDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function ApiDetailsDrawer({
  api,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onToggleMonitoring,
  onCopyUrl,
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    setCopied(false);
  }, [api?.id]);

  const handleCopy = () => {
    if (!api) return;
    onCopyUrl(api);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <AnimatePresence>
      {isOpen && api && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={`API Details for ${api.name}`}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-navy-950/50 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-silver-200 bg-white shadow-2xl"
          >
            {/* Drawer Header */}
            <div className="flex items-start justify-between gap-4 border-b border-silver-200 px-6 py-5 bg-silver-50/60">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <ApiMethodBadge method={api.method} />
                  <EnvironmentBadge environment={api.environment} />
                  <ApiStatusBadge status={api.status} />
                </div>
                <h2 className="mt-3 text-lg font-bold tracking-tight text-navy-900">
                  {api.name}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-silver-700">
                  {api.description}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close details drawer"
                className="rounded-lg p-1.5 text-silver-500 transition-colors hover:bg-silver-200/70 hover:text-navy-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 custom-scrollbar">
              {/* Endpoint URL Box */}
              <div className="rounded-xl border border-silver-200 bg-navy-950 p-4 text-white">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-silver-400">
                    Full Endpoint URL
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-[11px] font-medium text-silver-200 transition-colors hover:bg-white/20 hover:text-white"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy URL
                      </>
                    )}
                  </button>
                </div>
                <p className="break-all font-mono text-xs text-violet-200 leading-relaxed">
                  {api.url}
                </p>
              </div>

              {/* Key Telemetry Snapshot */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-silver-200/90 bg-white p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-silver-600">
                    <Gauge className="h-3.5 w-3.5 text-violet-600" />
                    Avg Response Time
                  </div>
                  <p className="mt-1.5 text-lg font-bold text-navy-900 tabular-nums">
                    {api.avgResponseTimeMs > 0 ? formatLatency(api.avgResponseTimeMs) : '—'}
                  </p>
                </div>
                <div className="rounded-xl border border-silver-200/90 bg-white p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-silver-600">
                    <Clock className="h-3.5 w-3.5 text-navy-700" />
                    Last Checked
                  </div>
                  <p className="mt-1.5 text-lg font-bold text-navy-900">
                    {formatRelativeTime(api.lastChecked)}
                  </p>
                </div>
              </div>

              {/* Monitoring Control Card */}
              <div
                className={cn(
                  'flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4',
                  api.monitoringEnabled
                    ? 'border-emerald-200/80 bg-emerald-50/60'
                    : 'border-silver-200 bg-silver-50'
                )}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                      api.monitoringEnabled
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-silver-200 text-silver-700'
                    )}
                  >
                    <Activity className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-navy-900">
                      Monitoring {api.monitoringEnabled ? 'Enabled' : 'Disabled'}
                    </p>
                    <p className="mt-0.5 text-[11px] text-silver-700">
                      {api.monitoringEnabled
                        ? 'Synthetic probes run automatically against this endpoint.'
                        : 'Active monitoring is currently paused for this endpoint.'}
                    </p>
                  </div>
                </div>
                <Button
                  variant={api.monitoringEnabled ? 'secondary' : 'primary'}
                  size="sm"
                  leftIcon={Power}
                  onClick={() => onToggleMonitoring(api)}
                >
                  {api.monitoringEnabled ? 'Disable' : 'Enable'}
                </Button>
              </div>

              {/* Metadata Specification Table */}
              <div className="rounded-xl border border-silver-200/90 divide-y divide-silver-100 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 text-xs bg-white">
                  <span className="text-silver-600">Project</span>
                  <span className="font-semibold text-navy-900">{api.project}</span>
                </div>
                <div className="flex items-center justify-between px-4 py-3 text-xs bg-silver-50/40">
                  <span className="text-silver-600">Environment</span>
                  <EnvironmentBadge environment={api.environment} size="xs" />
                </div>
                <div className="flex items-center justify-between px-4 py-3 text-xs bg-white">
                  <span className="text-silver-600">Expected Status Code</span>
                  <span className="inline-flex items-center gap-1 font-mono font-semibold text-navy-900">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                    HTTP {api.expectedStatusCode}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-3 text-xs bg-silver-50/40">
                  <span className="text-silver-600">Request Timeout</span>
                  <span className="font-mono font-semibold text-navy-900 tabular-nums">
                    {formatLatency(api.requestTimeoutMs)}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-3 text-xs bg-white">
                  <span className="inline-flex items-center gap-1.5 text-silver-600">
                    <Calendar className="h-3.5 w-3.5" />
                    Created Date
                  </span>
                  <span className="font-medium text-navy-900">
                    {formatDateTime(api.createdAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-3 text-xs bg-silver-50/40">
                  <span className="inline-flex items-center gap-1.5 text-silver-600">
                    <Calendar className="h-3.5 w-3.5" />
                    Updated Date
                  </span>
                  <span className="font-medium text-navy-900">
                    {formatDateTime(api.updatedAt)}
                  </span>
                </div>
              </div>

              {/* Tags */}
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-navy-900 mb-2">
                  <Tag className="h-3.5 w-3.5 text-silver-500" />
                  Tags
                </div>
                {api.tags?.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {api.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-violet-200/80 bg-violet-50 px-2.5 py-0.5 text-[11px] font-medium text-violet-700"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-silver-600">No tags assigned.</p>
                )}
              </div>
            </div>

            {/* Footer Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-silver-200 bg-silver-50/70 px-6 py-4">
              <Button
                variant="danger"
                size="sm"
                leftIcon={Trash2}
                onClick={() => onDelete(api)}
              >
                Delete API
              </Button>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" onClick={onClose}>
                  Close
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={Pencil}
                  onClick={() => onEdit(api)}
                >
                  Edit API
                </Button>
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

export default ApiDetailsDrawer;
