import { useState } from 'react';
import { CalendarClock, Pencil, Plus, Trash2 } from 'lucide-react';
import { Button, ConfirmDialog, Input, Modal, Select } from '@/components/common';
import { EnvironmentBadge } from '@/components/registry';
import { CHECK_INTERVAL_OPTIONS } from '@/data/monitoringData';
import { ENVIRONMENT_OPTIONS } from '@/data/registryEnvironments';
import { formatRelativeTime } from '@/utils/formatters';

export function MonitoringScheduleList({
  schedules,
  onSaveSchedule,
  onToggleSchedule,
  onDeleteSchedule,
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const [name, setName] = useState('');
  const [environment, setEnvironment] = useState('Production');
  const [interval, setInterval] = useState('5m');
  const [apiCount, setApiCount] = useState(1);
  const [error, setError] = useState('');

  const openCreate = () => {
    setEditing(null);
    setName('');
    setEnvironment('Production');
    setInterval('5m');
    setApiCount(1);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (sch) => {
    setEditing(sch);
    setName(sch.name);
    setEnvironment(sch.environment);
    setInterval(sch.interval);
    setApiCount(sch.apiCount);
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim().length < 3) {
      setError('Schedule name must be at least 3 characters.');
      return;
    }
    onSaveSchedule(editing?.id ?? null, {
      name: name.trim(),
      environment,
      interval,
      apiCount: Math.max(1, Number(apiCount) || 1),
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-violet-200 bg-violet-50/50 px-4 py-3 text-xs text-violet-900">
        <span>
          <strong>Simulated Schedules:</strong> Backend cron execution will be managed by Spring
          Boot in production. No background browser timers are created here.
        </span>
        <Button variant="primary" size="sm" leftIcon={Plus} onClick={openCreate}>
          New Schedule
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {schedules.map((sch) => (
          <div key={sch.id} className="surface-card p-5 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] font-semibold text-silver-500">
                    {sch.id}
                  </span>
                  <EnvironmentBadge environment={sch.environment} size="xs" />
                </div>
                <h3 className="mt-2 text-sm font-bold text-navy-900">{sch.name}</h3>
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-silver-700">
                  <CalendarClock className="h-3.5 w-3.5 text-violet-600" />
                  Every <strong className="text-navy-900">{sch.interval}</strong> · {sch.apiCount}{' '}
                  APIs
                </p>
              </div>
              <label className="relative inline-flex cursor-pointer items-center shrink-0">
                <input
                  type="checkbox"
                  checked={sch.enabled}
                  onChange={() => onToggleSchedule(sch.id)}
                  className="peer sr-only"
                />
                <div className="h-6 w-11 rounded-full bg-silver-300 transition-colors after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:bg-violet-600 peer-checked:after:translate-x-5" />
                <span className="sr-only">Toggle {sch.name}</span>
              </label>
            </div>

            <div className="flex items-center justify-between border-t border-silver-100 pt-3 text-[11px] text-silver-600">
              <span>
                Next simulated check: {sch.enabled ? formatRelativeTime(sch.nextRunAt) : 'Paused'}
              </span>
              <div className="flex items-center gap-1">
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
          </div>
        ))}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        size="sm"
        title={editing ? 'Edit Monitoring Schedule' : 'Create Monitoring Schedule'}
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" form="schedule-form">
              Save Schedule
            </Button>
          </>
        }
      >
        <form id="schedule-form" onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Schedule Name"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError('');
            }}
            error={error}
            placeholder="e.g. Critical APIs Heartbeat"
          />
          <Select
            label="Environment"
            value={environment}
            onChange={(e) => setEnvironment(e.target.value)}
            options={ENVIRONMENT_OPTIONS}
          />
          <Select
            label="Check Interval"
            value={interval}
            onChange={(e) => setInterval(e.target.value)}
            options={CHECK_INTERVAL_OPTIONS}
          />
          <Input
            label="Assigned APIs Count"
            type="number"
            min={1}
            value={apiCount}
            onChange={(e) => setApiCount(e.target.value)}
          />
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) onDeleteSchedule(deleting.id);
          setDeleting(null);
        }}
        title="Delete monitoring schedule?"
        description={deleting ? `Remove "${deleting.name}" from simulated schedules?` : ''}
        confirmLabel="Delete Schedule"
      />
    </div>
  );
}

export default MonitoringScheduleList;
