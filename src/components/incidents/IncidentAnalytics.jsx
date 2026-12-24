import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { ChartCard, Select } from '@/components/common';
import { ANALYTICS_METRICS_BY_RANGE, INCIDENT_TREND_BY_RANGE } from '@/data/incidentData';

const RANGE_OPTIONS = [
  { value: '24h', label: 'Last 24 hours' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
];

export function IncidentAnalytics({ incidents, range, onRangeChange }) {
  const total = incidents.length;
  const resolved = incidents.filter((i) => i.status === 'Resolved').length;
  const resolutionRate = total > 0 ? ((resolved / total) * 100).toFixed(1) : '0.0';
  const metrics = ANALYTICS_METRICS_BY_RANGE[range] || ANALYTICS_METRICS_BY_RANGE['7d'];
  const trend = INCIDENT_TREND_BY_RANGE[range] || INCIDENT_TREND_BY_RANGE['7d'];

  const bySeverity = ['Critical', 'High', 'Medium', 'Low'].map((name) => ({
    name,
    count: incidents.filter((i) => i.severity === name).length,
  }));

  const byStatus = ['Open', 'Investigating', 'Identified', 'Monitoring', 'Resolved'].map(
    (name) => ({
      name,
      count: incidents.filter((i) => i.status === name).length,
    })
  );

  const apiCounts = {};
  incidents.forEach((i) => {
    apiCounts[i.affectedApi] = (apiCounts[i.affectedApi] || 0) + 1;
  });
  const mostAffected = Object.entries(apiCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-silver-700">
          Simulated reliability metrics (MTTA, MTTR, and resolution performance).
        </p>
        <div className="w-40">
          <Select
            aria-label="Analytics time range"
            value={range}
            onChange={(e) => onRangeChange(e.target.value)}
            options={RANGE_OPTIONS}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="surface-card p-5">
          <p className="text-xs font-medium text-silver-600">Mean Time to Acknowledge (MTTA)</p>
          <p className="mt-2 text-2xl font-bold text-navy-900 tabular-nums">
            {metrics.mttaMinutes} min
          </p>
        </div>
        <div className="surface-card p-5">
          <p className="text-xs font-medium text-silver-600">Mean Time to Resolve (MTTR)</p>
          <p className="mt-2 text-2xl font-bold text-violet-700 tabular-nums">
            {metrics.mttrMinutes} min
          </p>
        </div>
        <div className="surface-card p-5">
          <p className="text-xs font-medium text-silver-600">Resolution Rate</p>
          <p className="mt-2 text-2xl font-bold text-emerald-700 tabular-nums">{resolutionRate}%</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <ChartCard title="Daily Incident Trend" subtitle={`Opened vs resolved (${range})`}>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trend} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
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
                  allowDecimals={false}
                />
                <Tooltip />
                <Bar
                  dataKey="opened"
                  name="Opened"
                  fill="#EF4444"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                />
                <Bar
                  dataKey="resolved"
                  name="Resolved"
                  fill="#10B981"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Incidents by Severity"
          subtitle="Total simulated incidents per severity tier"
        >
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bySeverity} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip />
                <Bar
                  dataKey="count"
                  name="Incidents"
                  fill="#7C3AED"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={42}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Incidents by Status" subtitle="Workflow breakdown">
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byStatus} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip />
                <Bar
                  dataKey="count"
                  name="Incidents"
                  fill="#162246"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={36}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Most Affected APIs" subtitle="Top endpoints ranked by incident count">
          <div className="space-y-3 pt-2">
            {mostAffected.map((item) => (
              <div key={item.name} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-navy-900 truncate">{item.name}</span>
                  <span className="font-semibold text-navy-900 tabular-nums">{item.count}</span>
                </div>
                <div className="h-2 w-full rounded-full bg-silver-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-violet-600"
                    style={{
                      width: `${Math.min(100, (item.count / Math.max(1, mostAffected[0]?.count || 1)) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>
    </div>
  );
}

export default IncidentAnalytics;
