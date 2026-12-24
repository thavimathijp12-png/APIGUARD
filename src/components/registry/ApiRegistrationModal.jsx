import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input, Modal, Select } from '@/components/common';
import { ENVIRONMENT_OPTIONS } from '@/data/registryEnvironments';
import { PROJECT_OPTIONS } from '@/data/registryProjects';

const HTTP_METHOD_OPTIONS = [
  { value: 'GET', label: 'GET' },
  { value: 'POST', label: 'POST' },
  { value: 'PUT', label: 'PUT' },
  { value: 'PATCH', label: 'PATCH' },
  { value: 'DELETE', label: 'DELETE' },
];

function isValidUrlOrPath(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function createSchema(existingApis, editingId) {
  return z
    .object({
      name: z
        .string()
        .trim()
        .min(3, 'API name must be at least 3 characters.')
        .max(100, 'API name must be 100 characters or fewer.'),
      description: z
        .string()
        .trim()
        .max(400, 'Description must be 400 characters or fewer.')
        .optional(),
      method: z.enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], {
        required_error: 'Please select an HTTP method.',
      }),
      url: z
        .string()
        .trim()
        .min(1, 'Endpoint URL is required.')
        .refine(
          isValidUrlOrPath,
          'Enter a valid http:// or https:// endpoint URL.'
        ),
      project: z.string().min(1, 'Please select a project.'),
      environment: z.enum(['Development', 'Testing', 'Staging', 'Production'], {
        required_error: 'Please select an environment.',
      }),
      tagsInput: z.string().optional(),
      requestTimeoutMs: z.coerce
        .number({ invalid_type_error: 'Enter a numeric timeout in ms.' })
        .int('Timeout must be a whole number.')
        .min(500, 'Minimum timeout is 500 ms.')
        .max(60000, 'Maximum timeout is 60,000 ms.'),
      expectedStatusCode: z.coerce
        .number({ invalid_type_error: 'Enter a valid HTTP status code.' })
        .int('Status code must be a whole number.')
        .min(100, 'Status code must be between 100 and 599.')
        .max(599, 'Status code must be between 100 and 599.'),
      monitoringEnabled: z.boolean().default(true),
    })
    .superRefine((data, ctx) => {
      const normalizedUrl = data.url.trim().replace(/\/+$/, '').toLowerCase();
      const duplicate = existingApis.find(
        (api) =>
          api.id !== editingId &&
          api.method === data.method &&
          api.environment === data.environment &&
          api.url.trim().replace(/\/+$/, '').toLowerCase() === normalizedUrl
      );

      if (duplicate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['url'],
          message: `Duplicate endpoint: ${data.method} already exists in ${data.environment} (${duplicate.name}).`,
        });
      }
    });
}

export function ApiRegistrationModal({
  isOpen,
  onClose,
  onSubmitApi,
  initialData = null,
  existingApis = [],
}) {
  const isEditing = Boolean(initialData);
  const schema = createSchema(existingApis, initialData?.id ?? null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      description: '',
      method: 'GET',
      url: 'https://api.apiguardian-demo.internal/v1/',
      project: PROJECT_OPTIONS[0]?.value || '',
      environment: 'Development',
      tagsInput: '',
      requestTimeoutMs: 3000,
      expectedStatusCode: 200,
      monitoringEnabled: true,
    },
  });

  const monitoringEnabled = watch('monitoringEnabled');

  useEffect(() => {
    if (!isOpen) return;

    if (initialData) {
      reset({
        name: initialData.name || '',
        description: initialData.description || '',
        method: initialData.method || 'GET',
        url: initialData.url || '',
        project: initialData.project || PROJECT_OPTIONS[0]?.value || '',
        environment: initialData.environment || 'Development',
        tagsInput: Array.isArray(initialData.tags) ? initialData.tags.join(', ') : '',
        requestTimeoutMs: initialData.requestTimeoutMs ?? 3000,
        expectedStatusCode: initialData.expectedStatusCode ?? 200,
        monitoringEnabled: Boolean(initialData.monitoringEnabled),
      });
    } else {
      reset({
        name: '',
        description: '',
        method: 'GET',
        url: 'https://api.apiguardian-demo.internal/v1/',
        project: PROJECT_OPTIONS[0]?.value || '',
        environment: 'Development',
        tagsInput: '',
        requestTimeoutMs: 3000,
        expectedStatusCode: 200,
        monitoringEnabled: true,
      });
    }
  }, [isOpen, initialData, reset]);

  const onFormSubmit = (values) => {
    const tags = (values.tagsInput || '')
      .split(',')
      .map((tag) => tag.trim().toLowerCase().replace(/^#/, ''))
      .filter(Boolean);

    const uniqueTags = Array.from(new Set(tags));

    onSubmitApi({
      name: values.name.trim(),
      description: values.description?.trim() || 'No description provided.',
      method: values.method,
      url: values.url.trim(),
      project: values.project,
      environment: values.environment,
      tags: uniqueTags,
      requestTimeoutMs: Number(values.requestTimeoutMs),
      expectedStatusCode: Number(values.expectedStatusCode),
      monitoringEnabled: Boolean(values.monitoringEnabled),
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title={isEditing ? 'Edit API Endpoint' : 'Register New API'}
      description={
        isEditing
          ? 'Update endpoint configuration, SLA thresholds, and monitoring preferences.'
          : 'Add a new REST API endpoint to the APIGUARD registry for tracking and monitoring.'
      }
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            type="submit"
            form="api-registration-form"
            isLoading={isSubmitting}
          >
            {isEditing ? 'Save Changes' : 'Register API'}
          </Button>
        </>
      }
    >
      <form
        id="api-registration-form"
        onSubmit={handleSubmit(onFormSubmit)}
        className="space-y-4"
        noValidate
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Input
              label="API Name"
              placeholder="e.g. Create Invoice Payment"
              required
              error={errors.name?.message}
              {...register('name')}
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="api-description"
              className="mb-1.5 block text-xs font-medium text-navy-900"
            >
              Description
            </label>
            <textarea
              id="api-description"
              rows={2}
              placeholder="Briefly describe the business purpose and contract behavior..."
              className="w-full rounded-[10px] border border-silver-200 bg-white px-3 py-2 text-sm text-navy-900 placeholder:text-silver-500 transition-colors hover:border-silver-300 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
              {...register('description')}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-rose-600">{errors.description.message}</p>
            )}
          </div>

          <Select
            label="HTTP Method"
            required
            options={HTTP_METHOD_OPTIONS}
            error={errors.method?.message}
            {...register('method')}
          />

          <Select
            label="Project"
            required
            options={PROJECT_OPTIONS}
            error={errors.project?.message}
            {...register('project')}
          />

          <div className="sm:col-span-2">
            <Input
              label="Endpoint URL"
              placeholder="https://api.apiguardian-demo.internal/v1/resource"
              required
              error={errors.url?.message}
              {...register('url')}
            />
          </div>

          <Select
            label="Environment"
            required
            options={ENVIRONMENT_OPTIONS}
            error={errors.environment?.message}
            {...register('environment')}
          />

          <Input
            label="Tags"
            placeholder="payments, billing, tier-1"
            helperText="Separate multiple tags with commas"
            {...register('tagsInput')}
          />

          <Input
            label="Request Timeout (ms)"
            type="number"
            min={500}
            max={60000}
            step={100}
            required
            error={errors.requestTimeoutMs?.message}
            {...register('requestTimeoutMs')}
          />

          <Input
            label="Expected Status Code"
            type="number"
            min={100}
            max={599}
            required
            error={errors.expectedStatusCode?.message}
            {...register('expectedStatusCode')}
          />
        </div>

        {/* Monitoring Enabled Toggle */}
        <div className="flex items-center justify-between gap-4 rounded-xl border border-silver-200 bg-silver-50/70 px-4 py-3">
          <div>
            <p className="text-xs font-semibold text-navy-900">Monitoring Enabled</p>
            <p className="mt-0.5 text-[11px] text-silver-700">
              {monitoringEnabled
                ? 'Continuous synthetic checks will be enabled for this endpoint.'
                : 'Endpoint is registered in catalog only; active probes are paused.'}
            </p>
          </div>
          <label className="relative inline-flex cursor-pointer items-center">
            <input
              type="checkbox"
              className="peer sr-only"
              {...register('monitoringEnabled')}
            />
            <div className="h-6 w-11 rounded-full bg-silver-300 transition-colors after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:bg-violet-600 peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-violet-500/40" />
            <span className="sr-only">Enable monitoring</span>
          </label>
        </div>
      </form>
    </Modal>
  );
}

export default ApiRegistrationModal;
