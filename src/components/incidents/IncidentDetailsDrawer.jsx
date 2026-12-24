import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Pencil, RotateCcw, Sparkles, X } from 'lucide-react';
import { Button, Select } from '@/components/common';
import { EnvironmentBadge } from '@/components/registry';
import { IncidentSeverityBadge } from './IncidentSeverityBadge';
import { IncidentStatusBadge } from './IncidentStatusBadge';
import { IncidentTimeline } from './IncidentTimeline';
import { IncidentComments } from './IncidentComments';
import { INCIDENT_SEVERITIES, INCIDENT_STATUSES, INCIDENT_TEAM_MEMBERS } from '@/data/incidentData';
import { formatRelativeTime } from '@/utils/formatters';

export function IncidentDetailsDrawer({
  incident,
  isOpen,
  onClose,
  onEdit,
  onAssign,
  onChangeSeverity,
  onChangeStatus,
  onAddComment,
  onResolveRequest,
  onReopenRequest,
}) {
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
      {isOpen && incident && (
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
            className="relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-silver-200 bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-silver-200 bg-silver-50/70 px-6 py-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-navy-800">{incident.id}</span>
                  <IncidentSeverityBadge severity={incident.severity} size="xs" />
                  <IncidentStatusBadge status={incident.status} size="xs" />
                  <EnvironmentBadge environment={incident.environment} size="xs" />
                  <span className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-2 py-0.5 text-[10px] font-bold text-violet-700">
                    <Sparkles className="h-3 w-3" /> MOCK DATA
                  </span>
                </div>
                <h2 className="mt-2 text-base font-bold text-navy-900">{incident.title}</h2>
                <p className="mt-1 text-xs leading-relaxed text-silver-700">
                  {incident.description}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close incident details"
                className="rounded-lg p-1.5 text-silver-500 hover:bg-silver-200/70 hover:text-navy-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6 custom-scrollbar">
              {/* Quick Triage Controls */}
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-silver-200 bg-silver-50/60 p-4 sm:grid-cols-3">
                <Select
                  label="Assignee"
                  value={incident.assigneeId}
                  onChange={(e) => onAssign(incident.id, e.target.value)}
                  options={INCIDENT_TEAM_MEMBERS.map((m) => ({ value: m.id, label: m.name }))}
                />
                <Select
                  label="Severity"
                  value={incident.severity}
                  onChange={(e) => onChangeSeverity(incident.id, e.target.value)}
                  options={INCIDENT_SEVERITIES.map((s) => ({ value: s, label: s }))}
                />
                <Select
                  label="Status"
                  value={incident.status}
                  onChange={(e) => onChangeStatus(incident.id, e.target.value)}
                  options={INCIDENT_STATUSES.map((s) => ({ value: s, label: s }))}
                />
              </div>

              {/* Metadata & Links */}
              <div className="rounded-xl border border-silver-200 divide-y divide-silver-100 text-xs overflow-hidden">
                <div className="flex justify-between gap-2 px-4 py-2.5 bg-white">
                  <span className="text-silver-600">Affected API</span>
                  <span className="font-semibold text-navy-900">{incident.affectedApi}</span>
                </div>
                <div className="flex justify-between gap-2 px-4 py-2.5 bg-silver-50/40">
                  <span className="text-silver-600">First Detected</span>
                  <span className="font-medium text-navy-900">
                    {formatRelativeTime(incident.createdAt)}
                  </span>
                </div>
                <div className="flex justify-between gap-2 px-4 py-2.5 bg-white">
                  <span className="text-silver-600">Last Updated</span>
                  <span className="font-medium text-navy-900">
                    {formatRelativeTime(incident.updatedAt)}
                  </span>
                </div>
                <div className="flex justify-between gap-2 px-4 py-2.5 bg-silver-50/40">
                  <span className="text-silver-600">Related Monitoring Check</span>
                  <Link
                    to="/monitoring?tab=history"
                    onClick={onClose}
                    className="font-mono font-semibold text-violet-700 underline-offset-2 hover:underline"
                  >
                    {incident.relatedCheckId}
                  </Link>
                </div>
                <div className="flex justify-between gap-2 px-4 py-2.5 bg-white">
                  <span className="text-silver-600">Related Test Execution</span>
                  <Link
                    to="/testing?tab=history"
                    onClick={onClose}
                    className="font-mono font-semibold text-violet-700 underline-offset-2 hover:underline"
                  >
                    {incident.relatedExecutionId}
                  </Link>
                </div>
              </div>

              {/* Error & Mock Response */}
              {incident.errorDetails && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-navy-900">
                    Error & Sample Response (Mock Data)
                  </h3>
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
                    <strong>HTTP {incident.errorDetails.statusCode}:</strong>{' '}
                    {incident.errorDetails.message}
                  </div>
                  <pre className="overflow-x-auto rounded-xl bg-navy-950 p-3.5 font-mono text-[11px] text-emerald-200 custom-scrollbar">
                    {incident.errorDetails.sampleResponse}
                  </pre>
                </div>
              )}

              {/* Comments */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-navy-900">
                  Comments & Collaboration ({incident.comments?.length ?? 0})
                </h3>
                <IncidentComments
                  comments={incident.comments || []}
                  onAddComment={(text) => onAddComment(incident.id, text)}
                />
              </div>

              {/* Timeline */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-navy-900">Incident Timeline</h3>
                <IncidentTimeline items={incident.timeline || []} />
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-silver-200 bg-silver-50/70 px-6 py-4">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={Pencil}
                onClick={() => onEdit(incident)}
              >
                Edit Details
              </Button>
              <div className="flex items-center gap-2">
                {incident.status === 'Resolved' ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={RotateCcw}
                    onClick={() => onReopenRequest(incident)}
                  >
                    Reopen Incident
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={CheckCircle2}
                    onClick={() => onResolveRequest(incident)}
                  >
                    Resolve Incident
                  </Button>
                )}
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

export default IncidentDetailsDrawer;
