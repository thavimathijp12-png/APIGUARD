import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertTriangle } from 'lucide-react';
import { Button, Input, Modal, Select } from '@/components/common';
import {
  INCIDENT_API_OPTIONS,
  INCIDENT_SEVERITIES,
  INCIDENT_STATUSES,
  INCIDENT_TEAM_MEMBERS,
} from '@/data/incidentData';
import { ENVIRONMENT_OPTIONS } from '@/data/registryEnvironments';

const incidentSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, 'Incident title must be at least 5 characters.')
    .max(120, 'Maximum 120 characters.'),
  description: z
    .string()
    .trim()
    .min(10, 'Provide at least 10 characters describing the incident.')
    .max(600, 'Maximum 600 characters.'),
  affectedApi: z.string().min(1, 'Select an affected API.'),
  environment: z.enum(['Development', 'Testing', 'Staging', 'Production']),
  severity: z.enum(INCIDENT_SEVERITIES),
  assigneeId: z.string().min(1, 'Assign a team member.'),
  status: z.enum(INCIDENT_STATUSES),
});

export function IncidentForm({
  isOpen,
  onClose,
  onSave,
  initialData = null,
  existingIncidents = [],
}) {
  const isEditing = Boolean(initialData);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(incidentSchema),
    defaultValues: {
      title: '',
      description: '',
      affectedApi: INCIDENT_API_OPTIONS[0],
      environment: 'Production',
      severity: 'High',
      assigneeId: INCIDENT_TEAM_MEMBERS[0].id,
      status: 'Open',
    },
  });

  const watchedApi = watch('affectedApi');
  const watchedEnv = watch('environment');

  const potentialDuplicate = !isEditing
    ? existingIncidents.find(
        (inc) =>
          inc.status !== 'Resolved' &&
          inc.affectedApi === watchedApi &&
          inc.environment === watchedEnv
      )
    : null;

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      reset({
        title: initialData.title || '',
        description: initialData.description || '',
        affectedApi: initialData.affectedApi || INCIDENT_API_OPTIONS[0],
        environment: initialData.environment || 'Production',
        severity: initialData.severity || 'High',
        assigneeId: initialData.assigneeId || INCIDENT_TEAM_MEMBERS[0].id,
        status: initialData.status || 'Open',
      });
    } else {
      reset({
        title: '',
        description: '',
        affectedApi: INCIDENT_API_OPTIONS[0],
        environment: 'Production',
        severity: 'High',
        assigneeId: INCIDENT_TEAM_MEMBERS[0].id,
        status: 'Open',
      });
    }
  }, [isOpen, initialData, reset]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title={isEditing ? `Edit Incident (${initialData.id})` : 'Create Simulated Incident'}
      description="Record and assign an API disruption or degradation for triage."
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" type="submit" form="incident-form">
            {isEditing ? 'Save Changes' : 'Create Incident'}
          </Button>
        </>
      }
    >
      <form id="incident-form" onSubmit={handleSubmit(onSave)} className="space-y-4" noValidate>
        {potentialDuplicate && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>
              <strong>Possible duplicate:</strong> {potentialDuplicate.id} is already active for{' '}
              {watchedApi} in {watchedEnv}.
            </span>
          </div>
        )}

        <Input
          label="Incident Title"
          placeholder="e.g. Intermittent 502 errors on Payment Capture"
          required
          error={errors.title?.message}
          {...register('title')}
        />

        <div>
          <label htmlFor="inc-desc" className="mb-1.5 block text-xs font-medium text-navy-900">
            Description <span className="text-rose-500">*</span>
          </label>
          <textarea
            id="inc-desc"
            rows={3}
            placeholder="Describe observed impact, symptoms, and detection source..."
            className="w-full rounded-[10px] border border-silver-200 bg-white px-3 py-2 text-sm text-navy-900 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
            {...register('description')}
          />
          {errors.description && (
            <p className="mt-1 text-xs text-rose-600">{errors.description.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label="Affected API"
            required
            options={INCIDENT_API_OPTIONS.map((name) => ({ value: name, label: name }))}
            error={errors.affectedApi?.message}
            {...register('affectedApi')}
          />
          <Select
            label="Environment"
            required
            options={ENVIRONMENT_OPTIONS}
            error={errors.environment?.message}
            {...register('environment')}
          />
          <Select
            label="Severity"
            required
            options={INCIDENT_SEVERITIES.map((s) => ({ value: s, label: s }))}
            error={errors.severity?.message}
            {...register('severity')}
          />
          <Select
            label="Initial Status"
            required
            options={INCIDENT_STATUSES.map((s) => ({ value: s, label: s }))}
            error={errors.status?.message}
            {...register('status')}
          />
          <div className="sm:col-span-2">
            <Select
              label="Assigned Team Member"
              required
              options={INCIDENT_TEAM_MEMBERS.map((m) => ({
                value: m.id,
                label: `${m.name} (${m.role})`,
              }))}
              error={errors.assigneeId?.message}
              {...register('assigneeId')}
            />
          </div>
        </div>
      </form>
    </Modal>
  );
}

export default IncidentForm;
