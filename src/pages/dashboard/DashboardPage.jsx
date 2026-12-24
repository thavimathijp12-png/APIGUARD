import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import {
  Activity,
  AlertOctagon,
  ArrowRight,
  CheckCircle2,
  Gauge,
  Layers,
  Plus,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import {
  Button,
  ChartCard,
  ConfirmDialog,
  DataTable,
  Input,
  KpiCard,
  KpiCardSkeleton,
  Modal,
  Select,
  StatusBadge,
} from '@/components/common';
import {
  ActivityTimelineCard,
  ApiHealthOverviewCard,
  MonitoringActivityChart,
  ResponseTimeTrendChart,
} from '@/components/dashboard';
import {
  API_HEALTH_OVERVIEW,
  DASHBOARD_TIME_RANGES,
  KPI_METRICS_BY_RANGE,
  MONITORING_ACTIVITY_DATA,
  RECENT_ACTIVITY_TIMELINE,
  RECENT_INCIDENTS,
  RECENT_TEST_EXECUTIONS,
  RESPONSE_TIME_TREND,
} from '@/data/dashboardData';
import { useApp } from '@/context/AppContext';
import { formatLatency } from '@/utils/formatters';

const ICON_MAP = {
  Layers,
  ShieldCheck,
  AlertOctagon,
  Gauge,
  Activity,
  CheckCircle2,
};

const registerApiSchema = z.object({
  name: z.string().min(3, 'API name must be at least 3 characters.'),
  endpoint: z
    .string()
    .min(1, 'Endpoint path is required.')
    .refine((val) => val.startsWith('/'), 'Endpoint must start with "/" (e.g. /v1/orders).'),
  method: z.enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']),
  environment: z.enum(['Production', 'Staging']),
});

export function DashboardPage() {
  const navigate = useNavigate();
  const { activeWorkspace, globalSearch } = useApp();

  const [timeRange, setTimeRange] = useState('24h');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [confirmAckOpen, setConfirmAckOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerApiSchema),
    defaultValues: {
      name: '',
      endpoint: '/v1/',
      method: 'GET',
      environment: activeWorkspace.environment,
    },
  });

  const rangeLabel = useMemo(
    () => DASHBOARD_TIME_RANGES.find((r) => r.value === timeRange)?.label ?? 'Last 24 hours',
    [timeRange]
  );

  const kpis = KPI_METRICS_BY_RANGE[timeRange] || KPI_METRICS_BY_RANGE['24h'];
  const trendData = RESPONSE_TIME_TREND[timeRange] || RESPONSE_TIME_TREND['24h'];
  const monitoringData = MONITORING_ACTIVITY_DATA[timeRange] || MONITORING_ACTIVITY_DATA['24h'];

  const filteredExecutions = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return RECENT_TEST_EXECUTIONS;
    return RECENT_TEST_EXECUTIONS.filter(
      (row) =>
        row.suite.toLowerCase().includes(q) ||
        row.id.toLowerCase().includes(q) ||
        row.environment.toLowerCase().includes(q) ||
        row.status.toLowerCase().includes(q)
    );
  }, [globalSearch]);

  const filteredIncidents = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return RECENT_INCIDENTS;
    return RECENT_INCIDENTS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.service.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.severity.toLowerCase().includes(q)
    );
  }, [globalSearch]);

  const showToast = (msg) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(''), 3200);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    window.setTimeout(() => {
      setIsRefreshing(false);
      showToast('Dashboard metrics refreshed with latest snapshot.');
    }, 450);
  };

  const onRegisterSubmit = (values) => {
    setIsRegisterOpen(false);
    reset({
      name: '',
      endpoint: '/v1/',
      method: 'GET',
      environment: activeWorkspace.environment,
    });
    showToast(`Draft API "${values.method} ${values.endpoint}" validated (backend integration pending).`);
  };

  const handleAcknowledgeConfirm = () => {
    const id = selectedIncident?.id;
    setConfirmAckOpen(false);
    setSelectedIncident(null);
    if (id) {
      showToast(`Incident ${id} acknowledged in demo mode.`);
    }
  };

  const testColumns = [
    {
      key: 'id',
      header: 'Run ID',
      sortable: true,
      render: (row) => (
        <span className="font-mono text-xs font-medium text-navy-700">{row.id}</span>
      ),
    },
    {
      key: 'suite',
      header: 'Test Suite',
      sortable: true,
      render: (row) => (
        <div>
          <div className="text-xs font-semibold text-navy-900">{row.suite}</div>
          <div className="mt-0.5 text-[11px] text-silver-600">
            {row.triggeredBy} · {row.executedAt}
          </div>
        </div>
      ),
    },
    {
      key: 'environment',
      header: 'Env',
      sortable: true,
      render: (row) => <StatusBadge status={row.environment} dot={false} size="xs" />,
    },
    {
      key: 'assertions',
      header: 'Assertions',
      align: 'right',
      render: (row) => (
        <span className="font-mono text-xs font-medium text-navy-900 tabular-nums">
          {row.assertions}
        </span>
      ),
    },
    {
      key: 'durationMs',
      header: 'Duration',
      sortable: true,
      align: 'right',
      render: (row) => (
        <span className="text-xs text-silver-700 tabular-nums">
          {formatLatency(row.durationMs)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      align: 'right',
      render: (row) => <StatusBadge status={row.status} size="xs" />,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="space-y-6"
    >
      {/* Inline Notification Toast */}
      {toastMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-violet-200 bg-violet-50 px-4 py-2.5 text-xs font-medium text-violet-900 shadow-sm"
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage('')}
            className="text-violet-700 hover:text-violet-900 font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">
              Executive API Overview
            </h1>
            <StatusBadge status={activeWorkspace.environment} size="xs" />
          </div>
          <p className="mt-1 text-sm text-silver-700">
            Real-time quality, reliability, and SLA performance for{' '}
            <span className="font-medium text-navy-900">{activeWorkspace.name}</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="w-40">
            <Select
              aria-label="Select time range"
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              options={DASHBOARD_TIME_RANGES}
            />
          </div>
          <Button
            variant="secondary"
            size="md"
            leftIcon={RefreshCw}
            onClick={handleRefresh}
            isLoading={isRefreshing}
          >
            Refresh
          </Button>
          <Button
            variant="primary"
            size="md"
            leftIcon={Plus}
            onClick={() => setIsRegisterOpen(true)}
          >
            Register API
          </Button>
        </div>
      </div>

      {/* KPI Metrics Grid (6 Required Metrics) */}
      <section aria-label="Key performance indicators">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {isRefreshing
            ? Array.from({ length: 6 }).map((_, idx) => <KpiCardSkeleton key={idx} />)
            : kpis.map((metric) => (
                <KpiCard
                  key={metric.id}
                  label={metric.label}
                  value={metric.value}
                  change={metric.change}
                  changeLabel={metric.changeLabel}
                  trend={metric.trend}
                  tone={metric.tone}
                  icon={ICON_MAP[metric.icon] || Layers}
                />
              ))}
        </div>
      </section>

      {/* Primary Charts Row: Response Time Trend + API Health Overview */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <ResponseTimeTrendChart data={trendData} rangeLabel={rangeLabel} />
        </div>
        <div className="xl:col-span-1">
          <ApiHealthOverviewCard data={API_HEALTH_OVERVIEW} />
        </div>
      </div>

      {/* Monitoring Activity + Recent Activity Timeline */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <MonitoringActivityChart data={monitoringData} rangeLabel={rangeLabel} />
        </div>
        <div className="xl:col-span-1">
          <ActivityTimelineCard items={RECENT_ACTIVITY_TIMELINE} />
        </div>
      </div>

      {/* Recent Test Executions + Recent Incidents */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <ChartCard
            title="Recent Test Executions"
            subtitle="Automated contract, regression, and synthetic API test runs"
            bodyClassName="p-0"
            action={
              <Button
                variant="ghost"
                size="sm"
                rightIcon={ArrowRight}
                onClick={() => navigate('/testing')}
              >
                View all
              </Button>
            }
          >
            <DataTable
              columns={testColumns}
              data={filteredExecutions}
              compact
              emptyTitle="No matching test runs"
              emptyDescription="Try clearing the global search filter to view recent executions."
            />
          </ChartCard>
        </div>

        <div className="xl:col-span-1">
          <ChartCard
            title="Recent Incidents"
            subtitle="Active and recently resolved service disruptions"
            bodyClassName="p-3"
            action={
              <Button
                variant="ghost"
                size="sm"
                rightIcon={ArrowRight}
                onClick={() => navigate('/incidents')}
              >
                Incidents
              </Button>
            }
          >
            {filteredIncidents.length === 0 ? (
              <div className="py-10 text-center text-xs text-silver-600">
                No incidents match your current search filter.
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredIncidents.map((incident) => (
                  <button
                    key={incident.id}
                    type="button"
                    onClick={() => setSelectedIncident(incident)}
                    className="w-full rounded-xl border border-silver-200/80 bg-white p-3.5 text-left transition-all hover:border-violet-300 hover:bg-violet-50/30 hover:shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-navy-700">
                        {incident.id}
                      </span>
                      <StatusBadge status={incident.severity} size="xs" />
                    </div>
                    <p className="mt-1.5 text-xs font-semibold leading-snug text-navy-900">
                      {incident.title}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-silver-600">
                      <span className="truncate">{incident.service}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <StatusBadge status={incident.status} dot={false} size="xs" />
                        <span>{incident.startedAt}</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </ChartCard>
        </div>
      </div>

      {/* Register API Modal (React Hook Form + Zod validation demo) */}
      <Modal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        title="Register New API Endpoint"
        description="Validate your API metadata before connecting the Spring Boot backend service."
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setIsRegisterOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              type="submit"
              form="register-api-form"
            >
              Validate & Save Draft
            </Button>
          </>
        }
      >
        <form
          id="register-api-form"
          onSubmit={handleSubmit(onRegisterSubmit)}
          className="space-y-4"
        >
          <Input
            label="API Service Name"
            placeholder="e.g. Orders Fulfillment API"
            required
            error={errors.name?.message}
            {...register('name')}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Select
              label="HTTP Method"
              required
              error={errors.method?.message}
              options={[
                { value: 'GET', label: 'GET' },
                { value: 'POST', label: 'POST' },
                { value: 'PUT', label: 'PUT' },
                { value: 'PATCH', label: 'PATCH' },
                { value: 'DELETE', label: 'DELETE' },
              ]}
              {...register('method')}
            />
            <div className="sm:col-span-2">
              <Input
                label="Endpoint Path"
                placeholder="/v1/orders/{id}"
                required
                error={errors.endpoint?.message}
                {...register('endpoint')}
              />
            </div>
          </div>
          <Select
            label="Target Environment"
            required
            error={errors.environment?.message}
            options={[
              { value: 'Production', label: 'Production' },
              { value: 'Staging', label: 'Staging' },
            ]}
            {...register('environment')}
          />
        </form>
      </Modal>

      {/* Incident Detail Modal */}
      <Modal
        isOpen={Boolean(selectedIncident)}
        onClose={() => setSelectedIncident(null)}
        title={selectedIncident ? `${selectedIncident.id} — Incident Details` : ''}
        description={selectedIncident?.service}
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setSelectedIncident(null)}>
              Close
            </Button>
            {selectedIncident?.status !== 'Resolved' && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setConfirmAckOpen(true)}
              >
                Acknowledge Incident
              </Button>
            )}
          </>
        }
      >
        {selectedIncident && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={selectedIncident.severity} />
              <StatusBadge status={selectedIncident.status} />
              <span className="text-xs text-silver-600">Started {selectedIncident.startedAt}</span>
            </div>
            <p className="text-sm font-medium text-navy-900">{selectedIncident.title}</p>
            <div className="rounded-xl border border-silver-200 bg-silver-50/70 p-4 text-xs text-silver-700 space-y-1.5">
              <div className="flex justify-between">
                <span className="font-medium text-silver-600">Assigned Owner</span>
                <span className="font-semibold text-navy-900">{selectedIncident.owner}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-silver-600">Workspace</span>
                <span className="font-semibold text-navy-900">{activeWorkspace.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-silver-600">Data Source</span>
                <span className="font-mono text-navy-700">Phase 1 Mock Snapshot</span>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Acknowledge Confirmation Dialog */}
      <ConfirmDialog
        isOpen={confirmAckOpen}
        onClose={() => setConfirmAckOpen(false)}
        onConfirm={handleAcknowledgeConfirm}
        variant="primary"
        title="Acknowledge this incident?"
        description="This confirms you are actively investigating the alert. In Phase 1, this action updates the UI demo state only."
        confirmLabel="Yes, acknowledge"
      />
    </motion.div>
  );
}

export default DashboardPage;
