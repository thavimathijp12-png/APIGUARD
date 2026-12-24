import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  AlertOctagon,
  Gauge,
  GitCompare,
  LayoutGrid,
  Lightbulb,
  Sparkles,
  Table2,
} from 'lucide-react';
import { ErrorState, KpiCardSkeleton, Select } from '@/components/common';
import {
  EndpointPerformanceTable,
  ErrorRateChart,
  LatencyDistributionChart,
  LatencyTrendChart,
  PerformanceComparison,
  PerformanceFilters,
  PerformanceInsights,
  PerformanceKpiCards,
  PerformanceOverview,
  ThroughputChart,
} from '@/components/performance';
import {
  ENDPOINT_PERFORMANCE_DATA,
  LATENCY_DISTRIBUTION_BUCKETS,
  PERFORMANCE_TIME_RANGES,
} from '@/data/performanceData';
import { performanceService } from '@/services';
import { formatLatency } from '@/utils/formatters';
import { cn } from '@/utils/cn';
import { useQueryTab } from '@/hooks/useQueryTab';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'latency', label: 'Latency', icon: Gauge },
  { id: 'throughput', label: 'Throughput', icon: Activity },
  { id: 'errors', label: 'Errors', icon: AlertOctagon },
  { id: 'comparison', label: 'API Comparison', icon: GitCompare },
  { id: 'endpoints', label: 'Endpoint Performance', icon: Table2 },
  { id: 'insights', label: 'Insights', icon: Lightbulb },
];

const API_SELECTOR_OPTIONS = [
  { value: 'ALL', label: 'All Registered APIs' },
  ...ENDPOINT_PERFORMANCE_DATA.map((api) => ({ value: api.id, label: api.name })),
];

const VALID_TAB_IDS = TABS.map((t) => t.id);

export function PerformanceAnalyticsPage() {
  const [activeTab, setActiveTab] = useQueryTab('overview', VALID_TAB_IDS);
  const [range, setRange] = useState('24h');
  const [selectedApiId, setSelectedApiId] = useState('ALL');
  const [compareIds, setCompareIds] = useState(['api-001', 'api-002', 'api-004']);

  // Endpoint table filters
  const [search, setSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState('ALL');
  const [envFilter, setEnvFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Service-loaded state
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [overview, setOverview] = useState(null);
  const [latencyData, setLatencyData] = useState([]);
  const [throughputData, setThroughputData] = useState([]);
  const [errorAnalytics, setErrorAnalytics] = useState(null);
  const [endpoints, setEndpoints] = useState(ENDPOINT_PERFORMANCE_DATA);
  const [insights, setInsights] = useState([]);

  useEffect(() => {
    let active = true;
    async function load() {
      setErrorMessage('');
      setIsLoading(true);
      try {
        const [ov, lat, thr, errA, ins] = await Promise.all([
          performanceService.getPerformanceOverview(range),
          performanceService.getLatencyTrends(range, selectedApiId),
          performanceService.getThroughputMetrics(range, selectedApiId),
          performanceService.getErrorAnalytics(range),
          performanceService.getPerformanceInsights(range),
        ]);
        if (!active) return;
        setOverview(ov);
        setLatencyData(lat);
        setThroughputData(thr);
        setErrorAnalytics(errA);
        setInsights(ins.insights);
      } catch (err) {
        if (active) setErrorMessage(err?.message || 'Unable to load performance analytics.');
      } finally {
        if (active) setIsLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [range, selectedApiId]);

  useEffect(() => {
    performanceService
      .getEndpointPerformance({
        search,
        method: methodFilter,
        environment: envFilter,
        status: statusFilter,
      })
      .then(setEndpoints);
  }, [search, methodFilter, envFilter, statusFilter]);

  const handleToggleCompare = (id) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 4) return prev;
      return [...prev, id];
    });
  };

  const latencySummary = useMemo(() => {
    if (!latencyData.length) return { min: 0, max: 0, avg: 0 };
    const min = Math.min(...latencyData.map((d) => d.minMs));
    const max = Math.max(...latencyData.map((d) => d.maxMs));
    const avg = Math.round(latencyData.reduce((s, d) => s + d.avgMs, 0) / latencyData.length);
    return { min, max, avg };
  }, [latencyData]);

  const throughputSummary = useMemo(() => {
    if (!throughputData.length) return { peakRps: 0, avgRpm: 0 };
    const peakRps = Math.max(...throughputData.map((d) => d.rps));
    const avgRpm = Math.round(
      throughputData.reduce((s, d) => s + d.rpm, 0) / throughputData.length
    );
    return { peakRps, avgRpm };
  }, [throughputData]);

  const hasEndpointFilters =
    Boolean(search.trim()) ||
    methodFilter !== 'ALL' ||
    envFilter !== 'ALL' ||
    statusFilter !== 'ALL';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="space-y-5"
    >
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">
              Performance Analytics
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-700">
              <Sparkles className="h-3 w-3" />
              MOCK DATA
            </span>
          </div>
          <p className="mt-1 text-sm text-silver-700">
            Analyze simulated latency percentiles, throughput, error trends, and side-by-side API
            performance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {(activeTab === 'latency' || activeTab === 'throughput') && (
            <div className="w-52">
              <Select
                aria-label="Filter by API"
                value={selectedApiId}
                onChange={(e) => setSelectedApiId(e.target.value)}
                options={API_SELECTOR_OPTIONS}
              />
            </div>
          )}
          <div className="w-40">
            <Select
              aria-label="Select time range"
              value={range}
              onChange={(e) => setRange(e.target.value)}
              options={PERFORMANCE_TIME_RANGES}
            />
          </div>
        </div>
      </div>

      {/* KPI Row */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <KpiCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <PerformanceKpiCards overview={overview} />
      )}

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Performance analytics tabs"
        className="flex flex-wrap items-center gap-1 border-b border-silver-200"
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
                'relative inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap',
                active ? 'text-violet-700' : 'text-silver-700 hover:text-navy-900'
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {tab.label}
              {active && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-t-full bg-violet-600" />
              )}
            </button>
          );
        })}
      </div>

      {/* Content */}
      {errorMessage ? (
        <ErrorState title="Unable to load performance metrics" description={errorMessage} />
      ) : (
        <>
          {activeTab === 'overview' && (
            <PerformanceOverview latencyData={latencyData} throughputData={throughputData} />
          )}

          {activeTab === 'latency' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="surface-card p-4">
                  <p className="text-xs font-medium text-silver-600">Minimum Response Time</p>
                  <p className="mt-1.5 text-2xl font-bold text-emerald-700 tabular-nums">
                    {formatLatency(latencySummary.min)}
                  </p>
                </div>
                <div className="surface-card p-4">
                  <p className="text-xs font-medium text-silver-600">Window Average</p>
                  <p className="mt-1.5 text-2xl font-bold text-navy-900 tabular-nums">
                    {formatLatency(latencySummary.avg)}
                  </p>
                </div>
                <div className="surface-card p-4">
                  <p className="text-xs font-medium text-silver-600">Maximum Response Time</p>
                  <p className="mt-1.5 text-2xl font-bold text-rose-600 tabular-nums">
                    {formatLatency(latencySummary.max)}
                  </p>
                </div>
              </div>
              <LatencyTrendChart
                data={latencyData}
                title="P50, P90, P95, P99 & Average Latency"
                subtitle="Use the API selector above to inspect a specific endpoint (MOCK DATA)"
              />
              <LatencyDistributionChart data={LATENCY_DISTRIBUTION_BUCKETS} />
            </div>
          )}

          {activeTab === 'throughput' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="surface-card p-4">
                  <p className="text-xs font-medium text-silver-600">
                    Peak Requests / Second (RPS)
                  </p>
                  <p className="mt-1.5 text-2xl font-bold text-violet-700 tabular-nums">
                    {throughputSummary.peakRps} RPS
                  </p>
                </div>
                <div className="surface-card p-4">
                  <p className="text-xs font-medium text-silver-600">
                    Average Requests / Minute (RPM)
                  </p>
                  <p className="mt-1.5 text-2xl font-bold text-navy-900 tabular-nums">
                    {throughputSummary.avgRpm.toLocaleString()} RPM
                  </p>
                </div>
              </div>
              <ThroughputChart data={throughputData} mode="rps" />
              <ThroughputChart data={throughputData} mode="volume" />
            </div>
          )}

          {activeTab === 'errors' && <ErrorRateChart analytics={errorAnalytics} />}

          {activeTab === 'comparison' && (
            <PerformanceComparison selectedIds={compareIds} onToggleId={handleToggleCompare} />
          )}

          {activeTab === 'endpoints' && (
            <div className="space-y-4">
              <PerformanceFilters
                search={search}
                onSearchChange={setSearch}
                methodFilter={methodFilter}
                onMethodChange={setMethodFilter}
                envFilter={envFilter}
                onEnvChange={setEnvFilter}
                statusFilter={statusFilter}
                onStatusChange={setStatusFilter}
                onClear={() => {
                  setSearch('');
                  setMethodFilter('ALL');
                  setEnvFilter('ALL');
                  setStatusFilter('ALL');
                }}
                hasActive={hasEndpointFilters}
                resultCount={endpoints.length}
                totalCount={ENDPOINT_PERFORMANCE_DATA.length}
              />
              <EndpointPerformanceTable endpoints={endpoints} />
            </div>
          )}

          {activeTab === 'insights' && <PerformanceInsights insights={insights} />}
        </>
      )}
    </motion.div>
  );
}

export default PerformanceAnalyticsPage;
