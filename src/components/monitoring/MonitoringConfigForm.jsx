import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input, Modal, Select } from '@/components/common';
import { CHECK_INTERVAL_OPTIONS } from '@/data/monitoringData';
import { ENVIRONMENT_OPTIONS } from '@/data/registryEnvironments';

const METHOD_OPTIONS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((m) => ({
  value: m,
  label: m,
}));

const configSchema = z.object({
  monitoringName: z.string().trim().min(3, 'Monitoring name must be at least 3 characters.'),
  url: z
    .string()
    .trim()
    .min(1, 'API endpoint URL is required.')
    .refine((val) => {
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    }, 'Enter a valid http:// or https:// URL.'),
  environment: z.enum(['Development', 'Testing', 'Staging', 'Production']),
  method: z.enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']),
  checkInterval: z.enum(['1m', '5m', '10m', '15m', '30m', '1h']),
  requestTimeoutMs: z.coerce
    .number({ invalid_type_error: 'Enter a numeric timeout.' })
    .int()
    .min(500, 'Minimum timeout is 500 ms.')
    .max(60000, 'Maximum timeout is 60,000 ms.'),
  expectedStatusCode: z.coerce
    .number({ invalid_type_error: 'Enter a valid HTTP code.' })
    .int()
    .min(100, 'Must be 100–599.')
    .max(599, 'Must be 100–599.'),
  retryCount: z.coerce
    .number({ invalid_type_error: 'Enter a retry count.' })
    .int()
    .min(0, 'Minimum is 0.')
    .max(5, 'Maximum is 5.'),
  alertThresholdMs: z.coerce
    .number({ invalid_type_error: 'Enter an alert threshold.' })
    .int()
    .min(100, 'Minimum is 100 ms.')
    .max(30000, 'Maximum is 30,000 ms.'),
  monitoringEnabled: z.boolean().default(true),
});

export function MonitoringConfigForm({ isOpen, onClose, onSave, initialData = null }) {
  const isEditing = Boolean(initialData);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(configSchema),
    defaultValues: {
      monitoringName: '',
      url: 'https://api.apiguardian-demo.internal/v1/',
      environment: 'Production',
      method: 'GET',
      checkInterval: '5m',
      requestTimeoutMs: 5000,
      expectedStatusCode: 200,
      retryCount: 2,
      alertThresholdMs: 400,
      monitoringEnabled: true,
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      reset({
        monitoringName: initialData.monitoringName || `${initialData.name} Monitor`,
        url: initialData.url || '',
        environment: initialData.environment || 'Production',
        method: initialData.method || 'GET',
        checkInterval: initialData.checkInterval || '5m',
        requestTimeoutMs: initialData.requestTimeoutMs ?? 5000,
        expectedStatusCode: initialData.expectedStatusCode ?? 200,
        retryCount: initialData.retryCount ?? 2,
        alertThresholdMs: initialData.alertThresholdMs ?? 400,
        monitoringEnabled: Boolean(initialData.monitoringEnabled),
      });
    } else {
      reset({
        monitoringName: '',
        url: 'https://api.apiguardian-demo.internal/v1/',
        environment: 'Production',
        method: 'GET',
        checkInterval: '5m',
        requestTimeoutMs: 5000,
        expectedStatusCode: 200,
        retryCount: 2,
        alertThresholdMs: 400,
        monitoringEnabled: true,
      });
    }
  }, [isOpen, initialData, reset]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title={isEditing ? 'Edit Monitoring Configuration' : 'New Monitoring Configuration'}
      description="Configure simulated probe intervals, thresholds, and retry policies."
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" type="submit" form="monitoring-config-form">
            {isEditing ? 'Save Configuration' : 'Create Monitor'}
          </Button>
        </>
      }
    >
      <form
        id="monitoring-config-form"
        onSubmit={handleSubmit(onSave)}
        className="space-y-4"
        noValidate
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Input
              label="Monitoring Name"
              placeholder="e.g. Payments Capture SLA Monitor"
              required
              error={errors.monitoringName?.message}
              {...register('monitoringName')}
            />
          </div>
          <div className="sm:col-span-2">
            <Input
              label="API Endpoint"
              placeholder="https://api.apiguardian-demo.internal/v3/payments/capture"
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
          <Select
            label="HTTP Method"
            required
            options={METHOD_OPTIONS}
            error={errors.method?.message}
            {...register('method')}
          />
          <Select
            label="Check Interval"
            required
            options={CHECK_INTERVAL_OPTIONS}
            error={errors.checkInterval?.message}
            {...register('checkInterval')}
          />
          <Input
            label="Request Timeout (ms)"
            type="number"
            required
            error={errors.requestTimeoutMs?.message}
            {...register('requestTimeoutMs')}
          />
          <Input
            label="Expected Status Code"
            type="number"
            required
            error={errors.expectedStatusCode?.message}
            {...register('expectedStatusCode')}
          />
          <Input
            label="Retry Count (0–5)"
            type="number"
            required
            error={errors.retryCount?.message}
            {...register('retryCount')}
          />
          <div className="sm:col-span-2">
            <Input
              label="Alert Latency Threshold (ms)"
              type="number"
              required
              error={errors.alertThresholdMs?.message}
              {...register('alertThresholdMs')}
            />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-silver-200 bg-silver-50/70 px-4 py-3">
          <div>
            <p className="text-xs font-semibold text-navy-900">Monitoring Enabled</p>
            <p className="text-[11px] text-silver-600">
              Simulated checks run in frontend demo state only.
            </p>
          </div>
          <label className="relative inline-flex cursor-pointer items-center">
            <input type="checkbox" className="peer sr-only" {...register('monitoringEnabled')} />
            <div className="h-6 w-11 rounded-full bg-silver-300 transition-colors after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:bg-violet-600 peer-checked:after:translate-x-5" />
            <span className="sr-only">Enable monitoring</span>
          </label>
        </div>
      </form>
    </Modal>
  );
}

export default MonitoringConfigForm;
