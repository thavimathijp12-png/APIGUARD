import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FilePlus2 } from 'lucide-react';
import { Button, Input, Select } from '@/components/common';
import {
  AVAILABLE_METRICS,
  REPORT_DATE_RANGES,
  REPORT_FORMATS,
  REPORT_TEMPLATES,
} from '@/data/reportData';
import { ENVIRONMENT_OPTIONS } from '@/data/registryEnvironments';
import { PROJECT_OPTIONS } from '@/data/registryProjects';
import { cn } from '@/utils/cn';

const builderSchema = z.object({
  name: z.string().trim().min(3, 'Report name must be at least 3 characters.'),
  type: z.string().min(1, 'Select a report type.'),
  dateRange: z.enum(['24h', '7d', '30d', '90d']),
  workspace: z.string().min(1, 'Workspace is required.'),
  project: z.string().min(1, 'Project is required.'),
  environment: z.string().min(1, 'Environment is required.'),
  groupBy: z.enum(['Environment', 'Project', 'Endpoint', 'Day']),
  chartType: z.enum(['bar', 'line']),
  format: z.enum(['CSV', 'JSON', 'PDF (Print)']),
});

export function CustomReportBuilder({ onGenerate }) {
  const [selectedMetrics, setSelectedMetrics] = useState([
    'Uptime %',
    'Avg Latency',
    'Error Rate',
  ]);
  const [metricsError, setMetricsError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(builderSchema),
    defaultValues: {
      name: '',
      type: REPORT_TEMPLATES[0].name,
      dateRange: '7d',
      workspace: 'Core Banking APIs',
      project: 'All',
      environment: 'All',
      groupBy: 'Environment',
      chartType: 'bar',
      format: 'JSON',
    },
  });

  const toggleMetric = (metric) => {
    setMetricsError('');
    setSelectedMetrics((prev) =>
      prev.includes(metric) ? prev.filter((m) => m !== metric) : [...prev, metric]
    );
  };

  const onFormSubmit = (values) => {
    if (selectedMetrics.length === 0) {
      setMetricsError('Select at least one metric to include in the report.');
      return;
    }
    onGenerate({
      ...values,
      metrics: selectedMetrics,
    });
  };

  return (
    <form
      onSubmit={handleSubmit(onFormSubmit)}
      className="surface-card p-6 space-y-5"
      noValidate
    >
      <div>
        <h2 className="text-base font-bold text-navy-900">Custom Report Builder</h2>
        <p className="mt-1 text-xs text-silver-700">
          Configure filters, grouping, chart style, and export format. Generated reports use Phase 8 mock data.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="sm:col-span-2 lg:col-span-2">
          <Input
            label="Report Name"
            placeholder="e.g. Q4 Payments SLA Review"
            required
            error={errors.name?.message}
            {...register('name')}
          />
        </div>
        <Select
          label="Report Type"
          required
          options={REPORT_TEMPLATES.map((t) => ({ value: t.name, label: t.name }))}
          error={errors.type?.message}
          {...register('type')}
        />
        <Select
          label="Date Range"
          required
          options={REPORT_DATE_RANGES}
          error={errors.dateRange?.message}
          {...register('dateRange')}
        />
        <Select
          label="Workspace"
          required
          options={[
            { value: 'Core Banking APIs', label: 'Core Banking APIs' },
            { value: 'Payments & Checkout', label: 'Payments & Checkout' },
            { value: 'Platform Staging', label: 'Platform Staging' },
          ]}
          error={errors.workspace?.message}
          {...register('workspace')}
        />
        <Select
          label="Project"
          required
          options={[{ value: 'All', label: 'All Projects' }, ...PROJECT_OPTIONS]}
          error={errors.project?.message}
          {...register('project')}
        />
        <Select
          label="Environment"
          required
          options={[{ value: 'All', label: 'All Environments' }, ...ENVIRONMENT_OPTIONS]}
          error={errors.environment?.message}
          {...register('environment')}
        />
        <Select
          label="Group By"
          required
          options={[
            { value: 'Environment', label: 'Environment' },
            { value: 'Project', label: 'Project' },
            { value: 'Endpoint', label: 'Endpoint' },
            { value: 'Day', label: 'Day' },
          ]}
          error={errors.groupBy?.message}
          {...register('groupBy')}
        />
        <Select
          label="Chart Preference"
          required
          options={[
            { value: 'bar', label: 'Bar Chart' },
            { value: 'line', label: 'Line Chart' },
          ]}
          error={errors.chartType?.message}
          {...register('chartType')}
        />
        <Select
          label="Default Export Format"
          required
          options={REPORT_FORMATS.map((f) => ({ value: f, label: f }))}
          error={errors.format?.message}
          {...register('format')}
        />
      </div>

      {/* Metrics Selector */}
      <div className="space-y-2">
        <span className="block text-xs font-semibold text-navy-900">
          Metrics to Include <span className="text-rose-500">*</span>
        </span>
        <div className="flex flex-wrap gap-2">
          {AVAILABLE_METRICS.map((metric) => {
            const active = selectedMetrics.includes(metric);
            return (
              <button
                key={metric}
                type="button"
                onClick={() => toggleMetric(metric)}
                className={cn(
                  'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                  active
                    ? 'border-violet-600 bg-violet-600 text-white'
                    : 'border-silver-200 bg-white text-navy-900 hover:border-violet-300 hover:bg-violet-50'
                )}
              >
                {metric}
              </button>
            );
          })}
        </div>
        {metricsError && <p className="text-xs text-rose-600">{metricsError}</p>}
      </div>

      <div className="flex justify-end border-t border-silver-100 pt-4">
        <Button variant="primary" size="md" type="submit" leftIcon={FilePlus2}>
          Generate Report & Preview
        </Button>
      </div>
    </form>
  );
}

export default CustomReportBuilder;
