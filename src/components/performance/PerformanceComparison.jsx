import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { ChartCard, DataTable } from '@/components/common';
import { PerformanceStatusBadge } from './PerformanceStatusBadge';
import { ENDPOINT_PERFORMANCE_DATA } from '@/data/performanceData';
import { formatLatency } from '@/utils/formatters';
import { cn } from '@/utils/cn';

export function PerformanceComparison({ selectedIds = [], onToggleId }) {
  const selectedApis = ENDPOINT_PERFORMANCE_DATA.filter((ep) => selectedIds.includes(ep.id));

  const chartData = selectedApis.map((api) => ({
    name: api.name.length > 20 ? `${api.name.slice(0, 18)}…` : api.name,
    avgMs: api.avgLatencyMs,
    p95Ms: api.p95Ms,
    p99Ms: api.p99Ms,
  }));

  const columns = [
    {
      key: 'name',
      header: 'API Name',
      render: (r) => <span className="text-xs font-semibold text-navy-900">{r.name}</span>,
    },
    {
      key: 'avgLatencyMs',
      header: 'Avg Latency',
      align: 'right',
      render: (r) => (
        <span className="font-mono text-xs tabular-nums">{formatLatency(r.avgLatencyMs)}</span>
      ),
    },
    {
      key: 'p95Ms',
      header: 'P95 Latency',
      align: 'right',
      render: (r) => (
        <span className="font-mono text-xs tabular-nums">{formatLatency(r.p95Ms)}</span>
      ),
    },
    {
      key: 'p99Ms',
      header: 'P99 Latency',
      align: 'right',
      render: (r) => (
        <span className="font-mono text-xs tabular-nums">{formatLatency(r.p99Ms)}</span>
      ),
    },
    {
      key: 'successRate',
      header: 'Success Rate',
      align: 'right',
      render: (r) => (
        <span className="font-mono text-xs text-emerald-700 font-semibold tabular-nums">
          {r.successRate.toFixed(2)}%
        </span>
      ),
    },
    {
      key: 'errorRate',
      header: 'Error Rate',
      align: 'right',
      render: (r) => (
        <span className="font-mono text-xs text-rose-600 font-semibold tabular-nums">
          {r.errorRate.toFixed(2)}%
        </span>
      ),
    },
    {
      key: 'rps',
      header: 'Throughput',
      align: 'right',
      render: (r) => <span className="font-mono text-xs tabular-nums">{r.rps} RPS</span>,
    },
    {
      key: 'uptime',
      header: 'Uptime',
      align: 'right',
      render: (r) => <span className="font-mono text-xs tabular-nums">{r.uptime.toFixed(2)}%</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <PerformanceStatusBadge status={r.status} size="xs" />,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Selector Pills (Max 4) */}
      <ChartCard
        title="Select APIs to Compare"
        subtitle={`Choose up to 4 endpoints (${selectedIds.length}/4 selected) · MOCK DATA`}
      >
        <div className="flex flex-wrap gap-2">
          {ENDPOINT_PERFORMANCE_DATA.map((api) => {
            const selected = selectedIds.includes(api.id);
            const disabled = !selected && selectedIds.length >= 4;
            return (
              <button
                key={api.id}
                type="button"
                disabled={disabled}
                onClick={() => onToggleId(api.id)}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-xs font-medium transition-all',
                  selected
                    ? 'border-violet-500 bg-violet-600 text-white shadow-sm'
                    : 'border-silver-200 bg-white text-navy-900 hover:border-violet-300 hover:bg-violet-50',
                  disabled && 'opacity-40 cursor-not-allowed'
                )}
              >
                {api.name}
              </button>
            );
          })}
        </div>
      </ChartCard>

      {selectedApis.length === 0 ? (
        <div className="surface-card p-10 text-center text-xs text-silver-600">
          Select at least one API above to view side-by-side latency and reliability metrics.
        </div>
      ) : (
        <>
          <ChartCard
            title="Latency Comparison (Avg vs P95 vs P99)"
            subtitle="Simulated millisecond comparison"
          >
            <div className="h-[270px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#64748B', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#64748B', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    unit="ms"
                  />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar
                    dataKey="avgMs"
                    name="Avg Latency"
                    fill="#0B132B"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                  />
                  <Bar
                    dataKey="p95Ms"
                    name="P95 Latency"
                    fill="#7C3AED"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                  />
                  <Bar
                    dataKey="p99Ms"
                    name="P99 Latency"
                    fill="#EF4444"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <div className="surface-card overflow-hidden">
            <DataTable columns={columns} data={selectedApis} compact />
          </div>
        </>
      )}
    </div>
  );
}

export default PerformanceComparison;
