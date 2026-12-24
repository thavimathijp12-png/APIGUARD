import { useState } from 'react';
import { CalendarClock, Mail, Pencil, Plus, Trash2 } from 'lucide-react';
import { Button, ConfirmDialog, Input, Modal, Select } from '@/components/common';
import { ReportFormatBadge } from './ReportFormatBadge';
import { REPORT_FORMATS, REPORT_TEMPLATES, SCHEDULE_FREQUENCIES } from '@/data/reportData';
import { formatRelativeTime } from '@/utils/formatters';

export function ScheduledReports({ schedules = [], onCreate, onUpdate, onToggle, onDelete }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const [name, setName] = useState('');
  const [templateName, setTemplateName] = useState(REPORT_TEMPLATES[0].name);
  const [frequency, setFrequency] = useState('Weekly');
  const [format, setFormat] = useState('CSV');
  const [recipients, setRecipients] = useState('');
  const [error, setError] = useState('');

  const openCreate = () => {
    setEditing(null);
    setName('');
    setTemplateName(REPORT_TEMPLATES[0].name);
    setFrequency('Weekly');
    setFormat('CSV');
    setRecipients('team-leads@example.internal (mock)');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (sch) => {
    setEditing(sch);
    setName(sch.name);
    setTemplateName(sch.templateName);
    setFrequency(sch.frequency);
    setFormat(sch.format);
    setRecipients(sch.recipients);
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim().length < 3) {
      setError('Schedule name must be at least 3 characters.');
      return;
    }
    const payload = {
      name: name.trim(),
      templateName,
      frequency,
      format,
      recipients: recipients.trim() || 'team@example.internal (mock)',
    };
    if (editing) onUpdate(editing.id, payload);
    else onCreate(payload);
    setModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-violet-200 bg-violet-50/50 px-4 py-3 text-xs text-violet-900">
        <span>
          <strong>Simulated Schedules Only:</strong> No emails are sent and no automated backend
          jobs execute in Phase 8.
        </span>
        <Button variant="primary" size="sm" leftIcon={Plus} onClick={openCreate}>
          New Schedule
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {schedules.map((sch) => (
          <div key={sch.id} className="surface-card p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] font-semibold text-silver-500">
                    {sch.id}
                  </span>
                  <ReportFormatBadge format={sch.format} size="xs" />
                </div>
                <label className="relative inline-flex cursor-pointer items-center shrink-0">
                  <input
                    type="checkbox"
                    checked={sch.enabled}
                    onChange={() => onToggle(sch)}
                    className="peer sr-only"
                  />
                  <div className="h-6 w-11 rounded-full bg-silver-300 transition-colors after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:bg-violet-600 peer-checked:after:translate-x-5" />
                  <span className="sr-only">Toggle {sch.name}</span>
                </label>
              </div>
              <h3 className="mt-2.5 text-sm font-bold text-navy-900">{sch.name}</h3>
              <p className="mt-1 text-xs text-silver-700">{sch.templateName}</p>
              <div className="mt-3 space-y-1.5 text-[11px] text-silver-600">
                <p className="inline-flex items-center gap-1.5">
                  <CalendarClock className="h-3.5 w-3.5 text-violet-600" />
                  {sch.frequency} · Next:{' '}
                  {sch.enabled ? formatRelativeTime(sch.nextRunAt) : 'Paused'}
                </p>
                <p className="flex items-center gap-1.5 truncate" title={sch.recipients}>
                  <Mail className="h-3.5 w-3.5 text-silver-500 shrink-0" />
                  <span className="truncate">{sch.recipients}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-1 border-t border-silver-100 pt-3">
              <button
                type="button"
                onClick={() => openEdit(sch)}
                aria-label={`Edit ${sch.name}`}
                className="rounded-lg p-1.5 text-silver-600 hover:bg-silver-100 hover:text-navy-900"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeleting(sch)}
                aria-label={`Delete ${sch.name}`}
                className="rounded-lg p-1.5 text-silver-600 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        size="sm"
        title={editing ? 'Edit Scheduled Report' : 'Create Scheduled Report'}
        description="Display-only mock scheduling configuration."
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" form="report-schedule-form">
              Save Schedule
            </Button>
          </>
        }
      >
        <form id="report-schedule-form" onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Schedule Name"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError('');
            }}
            error={error}
            placeholder="e.g. Weekly SRE Digest"
          />
          <Select
            label="Report Template"
            value={templateName}
            onChange={(e) => setTemplateName(e.target.value)}
            options={REPORT_TEMPLATES.map((t) => ({ value: t.name, label: t.name }))}
          />
          <Select
            label="Frequency"
            value={frequency}
            onChange={(e) => setFrequency(e.target.value)}
            options={SCHEDULE_FREQUENCIES}
          />
          <Select
            label="Export Format"
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            options={REPORT_FORMATS.map((f) => ({ value: f, label: f }))}
          />
          <Input
            label="Recipients (Display-Only Mock)"
            value={recipients}
            onChange={(e) => setRecipients(e.target.value)}
            placeholder="team@example.internal"
          />
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) onDelete(deleting.id);
          setDeleting(null);
        }}
        title="Delete scheduled report?"
        description={deleting ? `Remove simulated schedule "${deleting.name}"?` : ''}
        confirmLabel="Delete Schedule"
      />
    </div>
  );
}

export default ScheduledReports;
