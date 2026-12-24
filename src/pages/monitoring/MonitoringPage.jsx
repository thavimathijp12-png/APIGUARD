import { useState, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import {
  BarChart3,
  CalendarClock,
  CheckCircle2,
  History,
  LayoutGrid,
  Plus,
  Server,
  Sparkles,
} from 'lucide-react';
import { Button, ChartCard, Select } from '@/components/common';
import {
  MonitoredApiTable,
  MonitoringConfigForm,
  MonitoringDetailsDrawer,
  MonitoringFilters,
  MonitoringHistoryTable,
  MonitoringKpiCards,
  MonitoringOverview,
  MonitoringScheduleList,
} from '@/components/monitoring';
import {
  FAILURE_FREQUENCY_DATA,
  INITIAL_MONITORED_APIS,
  INITIAL_MONITORING_HISTORY,
  INITIAL_MONITORING_SCHEDULES,
  RESPONSE_TIME_DISTRIBUTION,
  simulateMonitoringCheck,
} from '@/data/monitoringData';
import { cn } from '@/utils/cn';
import { useQueryTab } from '@/hooks/useQueryTab';
import { formatLatency } from '@/utils/formatters';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'apis', label: 'Monitored APIs', icon: Server },
  { id: 'history', label: 'Check History', icon: History },
  { id: 'schedules', label: 'Schedules', icon: CalendarClock },
  { id: 'analytics', label: 'Uptime & Analytics', icon: BarChart3 },
];

const RANGE_OPTIONS = [
  { value: '24h', label: 'Last 24 hours' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
];

const VALID_TAB_IDS = ['overview', 'apis', 'history', 'schedules', 'analytics'];

export function MonitoringPage() {
  const [activeTab, setActiveTab] = useQueryTab('overview', VALID_TAB_IDS);
  const [range, setRange] = useState('24h');

  const [apis, setApis] = useState(INITIAL_MONITORED_APIS);
  const [history, setHistory] = useState(INITIAL_MONITORING_HISTORY);
  const [schedules, setSchedules] = useState(INITIAL_MONITORING_SCHEDULES);

  // Filters
  const [search, setSearch] = useState('');
  const [envFilter, setEnvFilter] = useState('ALL');
  const [healthFilter, setHealthFilter] = useState('ALL');

  // Modals / Drawer
  const [configOpen, setConfigOpen] = useState(false);
  const [editingApi, setEditingApi] = useState(null);
  const [selectedApiId, setSelectedApiId] = useState(null);

  // Feedback toast
  const [toast, setToast] = useState('');
  const showToast = useCallback((msg) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? '' : curr));
    }, 3400);
  }, []);

  const selectedApi = useMemo(
    () => apis.find((a) => a.id === selectedApiId) || null,
    [apis, selectedApiId]
  );

  const filteredApis = useMemo(() => {
    const q = search.trim().toLowerCase();
    return apis.filter((api) => {
      if (envFilter !== 'ALL' && api.environment !== envFilter) return false;
      if (healthFilter !== 'ALL' && api.healthStatus !== healthFilter) return false;
      if (q && !api.name.toLowerCase().includes(q) && !api.url.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [apis, search, envFilter, healthFilter]);

  const hasActiveFilters = Boolean(search.trim()) || envFilter !== 'ALL' || healthFilter !== 'ALL';

  const handleToggleMonitoring = (api) => {
    const nextEnabled = !api.monitoringEnabled;
    setApis((prev) =>
      prev.map((item) =>
        item.id === api.id
          ? {
              ...item,
              monitoringEnabled: nextEnabled,
              healthStatus: nextEnabled
                ? item.healthStatus === 'Paused'
                  ? 'Healthy'
                  : item.healthStatus
                : 'Paused',
            }
          : item
      )
    );
    showToast(`Monitoring ${nextEnabled ? 'resumed' : 'paused'} for "${api.name}" (mock state).`);
  };

  const handleSimulateCheck = (api) => {
    const record = simulateMonitoringCheck(api);
    setHistory((prev) => [record, ...prev]);
    setApis((prev) =>
      prev.map((item) =>
        item.id === api.id
          ? {
              ...item,
              healthStatus: record.result,
              avgResponseTimeMs: record.responseTimeMs,
              lastChecked: record.timestamp,
              lastSuccessAt: record.result === 'Healthy' ? record.timestamp : item.lastSuccessAt,
              lastFailureAt: record.result !== 'Healthy' ? record.timestamp : item.lastFailureAt,
            }
          : item
      )
    );
    showToast(`Simulated probe for "${api.name}": ${record.result} (${record.responseTimeMs} ms).`);
  };

  const handleSaveConfig = (values) => {
    if (editingApi) {
      setApis((prev) =>
        prev.map((item) =>
          item.id === editingApi.id
            ? {
                ...item,
                ...values,
                name: values.monitoringName.replace(/ Monitor$/i, ''),
                healthStatus: values.monitoringEnabled
                  ? item.healthStatus === 'Paused'
                    ? 'Healthy'
                    : item.healthStatus
                  : 'Paused',
              }
            : item
        )
      );
      showToast(`Updated monitoring config for "${values.monitoringName}".`);
    } else {
      const created = {
        id: `mon-${Date.now().toString(36)}`,
        apiId: `custom-${Date.now().toString(36)}`,
        ...values,
        name: values.monitoringName,
        project: 'Core Banking',
        healthStatus: values.monitoringEnabled ? 'Healthy' : 'Paused',
        uptimePercent: 100.0,
        uptime24h: 100.0,
        uptime7d: 100.0,
        uptime30d: 100.0,
        avgResponseTimeMs: values.monitoringEnabled ? 115 : 0,
        minResponseTimeMs: values.monitoringEnabled ? 72 : 0,
        maxResponseTimeMs: values.monitoringEnabled ? 188 : 0,
        p95ResponseTimeMs: values.monitoringEnabled ? 162 : 0,
        lastChecked: new Date().toISOString(),
        lastSuccessAt: new Date().toISOString(),
        lastFailureAt: null,
      };
      setApis((prev) => [created, ...prev]);
      showToast(`Created monitoring config "${created.monitoringName}".`);
    }
    setConfigOpen(false);
    setEditingApi(null);
  };

  const handleSaveSchedule = (id, payload) => {
    if (id) {
      setSchedules((prev) => prev.map((s) => (s.id === id ? { ...s, ...payload } : s)));
      showToast(`Updated schedule "${payload.name}".`);
    } else {
      const created = {
        id: `SCH-${105 + schedules.length}`,
        ...payload,
        nextRunAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
        enabled: true,
      };
      setSchedules((prev) => [created, ...prev]);
      showToast(`Created simulated schedule "${created.name}".`);
    }
  };

  // Analytics summaries
  const activeApis = apis.filter((a) => a.monitoringEnabled && a.avgResponseTimeMs > 0);
  const analyticsAvgUptime24h =
    activeApis.length > 0
      ? (activeApis.reduce((s, a) => s + a.uptime24h, 0) / activeApis.length).toFixed(2)
      : '0.00';
  const analyticsAvgUptime7d =
    activeApis.length > 0
      ? (activeApis.reduce((s, a) => s + a.uptime7d, 0) / activeApis.length).toFixed(2)
      : '0.00';
  const analyticsAvgUptime30d =
    activeApis.length > 0
      ? (activeApis.reduce((s, a) => s + a.uptime30d, 0) / activeApis.length).toFixed(2)
      : '0.00';
  const analyticsAvgLatency =
    activeApis.length > 0
      ? Math.round(activeApis.reduce((s, a) => s + a.avgResponseTimeMs, 0) / activeApis.length)
      : 0;
  const analyticsP95 =
    activeApis.length > 0
      ? Math.round(activeApis.reduce((s, a) => s + a.p95ResponseTimeMs, 0) / activeApis.length)
      : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="space-y-5"
    >
      {/* Feedback Toast */}
      {toast && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900 shadow-sm"
        >
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span className="truncate">{toast}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast('')}
            className="shrink-0 font-semibold text-emerald-700 hover:text-emerald-900"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">
              API Monitoring
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-700">
              <Sparkles className="h-3 w-3" />
              MOCK DATA · SIMULATED MONITORING
            </span>
          </div>
          <p className="mt-1 text-sm text-silver-700">
            Track simulated endpoint health, uptime trends, latency percentiles, and monitoring
            schedules.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="w-36">
            <Select
              aria-label="Time range"
              value={range}
              onChange={(e) => setRange(e.target.value)}
              options={RANGE_OPTIONS}
            />
          </div>
          <Button
            variant="primary"
            size="md"
            leftIcon={Plus}
            onClick={() => {
              setEditingApi(null);
              setConfigOpen(true);
            }}
          >
            Add Monitor
          </Button>
        </div>
      </div>

      {/* KPI Row */}
      <MonitoringKpiCards apis={apis} />

      {/* Module Tabs */}
      <div
        role="tablist"
        aria-label="Monitoring sections"
        className="flex flex-wrap items-center gap-1.5 border-b border-silver-200"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'relative inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold transition-colors',
                active ? 'text-violet-700' : 'text-silver-700 hover:text-navy-900'
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {tab.label}
              {active && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-t-full bg-violet-600" />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <MonitoringOverview
          apis={apis}
          history={history}
          schedules={schedules}
          range={range}
          onSelectApi={(api) => setSelectedApiId(api.id)}
          onNavigateTab={setActiveTab}
        />
      )}

      {activeTab === 'apis' && (
        <div className="space-y-4">
          <MonitoringFilters
            search={search}
            onSearchChange={setSearch}
            envFilter={envFilter}
            onEnvChange={setEnvFilter}
            healthFilter={healthFilter}
            onHealthChange={setHealthFilter}
            onClear={() => {
              setSearch('');
              setEnvFilter('ALL');
              setHealthFilter('ALL');
            }}
            hasActive={hasActiveFilters}
            resultCount={filteredApis.length}
            totalCount={apis.length}
          />
          <MonitoredApiTable
            apis={filteredApis}
            onSelectApi={(api) => setSelectedApiId(api.id)}
            onToggleMonitoring={handleToggleMonitoring}
            onSimulateCheck={handleSimulateCheck}
          />
        </div>
      )}

      {activeTab === 'history' && <MonitoringHistoryTable history={history} />}

      {activeTab === 'schedules' && (
        <MonitoringScheduleList
          schedules={schedules}
          onSaveSchedule={handleSaveSchedule}
          onToggleSchedule={(id) => {
            setSchedules((prev) =>
              prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
            );
            showToast('Schedule state updated (simulated).');
          }}
          onDeleteSchedule={(id) => {
            setSchedules((prev) => prev.filter((s) => s.id !== id));
            showToast('Schedule deleted.');
          }}
        />
      )}

      {activeTab === 'analytics' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="surface-card p-4">
              <p className="text-xs font-medium text-silver-600">24-Hour Uptime</p>
              <p className="mt-1.5 text-2xl font-bold text-emerald-700 tabular-nums">
                {analyticsAvgUptime24h}%
              </p>
            </div>
            <div className="surface-card p-4">
              <p className="text-xs font-medium text-silver-600">7-Day Uptime</p>
              <p className="mt-1.5 text-2xl font-bold text-emerald-700 tabular-nums">
                {analyticsAvgUptime7d}%
              </p>
            </div>
            <div className="surface-card p-4">
              <p className="text-xs font-medium text-silver-600">30-Day Uptime</p>
              <p className="mt-1.5 text-2xl font-bold text-emerald-700 tabular-nums">
                {analyticsAvgUptime30d}%
              </p>
            </div>
            <div className="surface-card p-4">
              <p className="text-xs font-medium text-silver-600">Avg Response Time</p>
              <p className="mt-1.5 text-2xl font-bold text-navy-900 tabular-nums">
                {formatLatency(analyticsAvgLatency)}
              </p>
            </div>
            <div className="surface-card p-4">
              <p className="text-xs font-medium text-silver-600">P95 Response Time</p>
              <p className="mt-1.5 text-2xl font-bold text-violet-700 tabular-nums">
                {formatLatency(analyticsP95)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <ChartCard
              title="Response Time Distribution"
              subtitle="Endpoint latency histogram (MOCK DATA)"
            >
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={RESPONSE_TIME_DISTRIBUTION}
                    margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="range"
                      tick={{ fill: '#64748B', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: '#64748B', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip />
                    <Bar
                      dataKey="count"
                      name="Endpoints"
                      fill="#7C3AED"
                      radius={[5, 5, 0, 0]}
                      maxBarSize={42}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <ChartCard
              title="Failure Frequency"
              subtitle="Daily simulated probe failures (Last 7 days)"
            >
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={FAILURE_FREQUENCY_DATA}
                    margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: '#64748B', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: '#64748B', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip />
                    <Bar
                      dataKey="failures"
                      name="Failures"
                      fill="#EF4444"
                      radius={[5, 5, 0, 0]}
                      maxBarSize={36}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>
        </div>
      )}

      {/* Config Modal */}
      <MonitoringConfigForm
        isOpen={configOpen}
        onClose={() => {
          setConfigOpen(false);
          setEditingApi(null);
        }}
        onSave={handleSaveConfig}
        initialData={editingApi}
      />

      {/* Details Drawer */}
      <MonitoringDetailsDrawer
        api={selectedApi}
        history={history}
        isOpen={Boolean(selectedApi)}
        onClose={() => setSelectedApiId(null)}
        onToggleMonitoring={handleToggleMonitoring}
        onEditConfig={(api) => {
          setEditingApi(api);
          setConfigOpen(true);
        }}
      />
    </motion.div>
  );
}

export default MonitoringPage;
