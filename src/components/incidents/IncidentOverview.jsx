import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Button, ChartCard } from '@/components/common';
import { IncidentSeverityBadge } from './IncidentSeverityBadge';
import { IncidentStatusBadge } from './IncidentStatusBadge';
import { INCIDENT_TREND_BY_RANGE } from '@/data/incidentData';
import { formatRelativeTime } from '@/utils/formatters';

const SEVERITY_COLORS = {
  Critical: '#EF4444',
  High: '#F97316',
  Medium: '#F59E0B',
  Low: '#0EA5E9',
};

const STATUS_COLORS = {
  Open: '#EF4444',
  Investigating: '#7C3AED',
  Identified: '#F59E0B',
  Monitoring: '#0EA5E9',
  Resolved: '#10B981',
};

export function IncidentOverview({ incidents, onSelectIncident, onNavigateTab }) {
  const severityData = ['Critical', 'High', 'Medium', 'Low']
    .map((name) => ({
      name,
      value: incidents.filter((i) => i.severity === name).length,
      color: SEVERITY_COLORS[name],
    }))
    .filter((d) => d.value > 0);

  const statusData = ['Open', 'Investigating', 'Identified', 'Monitoring', 'Resolved']
    .map((name) => ({
      name,
      value: incidents.filter((i) => i.status === name).length,
      color: STATUS_COLORS[name],
    }))
    .filter((d) => d.value > 0);

  const apiCounts = {};
  incidents.forEach((inc) => {
    apiCounts[inc.affectedApi] = (apiCounts[inc.affectedApi] || 0) + 1;
  });
  const mostAffected = Object.entries(apiCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const recentActivity = incidents
    .flatMap((inc) =>
      (inc.timeline || []).map((t) => ({ ...t, incidentId: inc.id, title: inc.title }))
    )
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-5">
      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <ChartCard
            title="Incident Trend"
            subtitle="Daily simulated opened vs resolved incidents (Last 7 days)"
          >
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={INCIDENT_TREND_BY_RANGE['7d']}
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
                    allowDecimals={false}
                  />
                  <Tooltip />
                  <Bar
                    dataKey="opened"
                    name="Opened"
                    fill="#EF4444"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={26}
                  />
                  <Bar
                    dataKey="resolved"
                    name="Resolved"
                    fill="#10B981"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={26}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        <ChartCard title="Severity Distribution" subtitle="Current breakdown by severity level">
          <div className="flex flex-col items-center">
            <div className="h-[175px] w-full max-w-[190px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={severityData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={74}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {severityData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 w-full space-y-1.5 text-xs">
              {severityData.map((d) => (
                <div key={d.name} className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-navy-900">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: d.color }}
                    />
                    {d.name}
                  </span>
                  <span className="font-semibold text-navy-900 tabular-nums">{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>
      </div>

      {/* Status Dist + Most Affected + Recent */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <ChartCard title="Status Distribution" subtitle="Workflow stage across all incidents">
          <div className="space-y-3">
            {statusData.map((st) => {
              const pct =
                incidents.length > 0 ? Math.round((st.value / incidents.length) * 100) : 0;
              return (
                <div key={st.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-navy-900">{st.name}</span>
                    <span className="font-semibold text-navy-900 tabular-nums">
                      {st.value} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-silver-100">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${pct}%`, backgroundColor: st.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </ChartCard>

        <ChartCard
          title="Most Affected APIs"
          subtitle="Endpoints with the highest simulated incident counts"
        >
          <div className="space-y-2.5">
            {mostAffected.map((api) => (
              <div
                key={api.name}
                className="flex items-center justify-between gap-3 rounded-xl border border-silver-200/80 bg-silver-50/50 px-3.5 py-2.5 text-xs"
              >
                <span className="font-medium text-navy-900 truncate">{api.name}</span>
                <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-bold text-violet-700 tabular-nums shrink-0">
                  {api.count}
                </span>
              </div>
            ))}
          </div>
        </ChartCard>

        <ChartCard title="Incident Activity Timeline" subtitle="Latest operational updates">
          <ul className="space-y-3">
            {recentActivity.map((act) => (
              <li key={act.id} className="flex items-start gap-2.5 text-xs">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-violet-500" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold text-navy-700">
                      {act.incidentId}
                    </span>
                    <span className="text-[10px] text-silver-500 shrink-0">
                      {formatRelativeTime(act.timestamp)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-navy-900 leading-snug">{act.message}</p>
                </div>
              </li>
            ))}
          </ul>
        </ChartCard>
      </div>

      {/* Recent Incidents List */}
      <ChartCard
        title="Recent Incidents"
        subtitle="Click any incident to open its full details, timeline, and collaboration drawer"
        bodyClassName="p-3"
        action={
          <Button variant="ghost" size="sm" onClick={() => onNavigateTab('list')}>
            View all incidents
          </Button>
        }
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {incidents.slice(0, 4).map((inc) => (
            <button
              key={inc.id}
              type="button"
              onClick={() => onSelectIncident(inc)}
              className="rounded-xl border border-silver-200/80 bg-white p-3.5 text-left transition-all hover:border-violet-300 hover:bg-violet-50/40"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-navy-800">{inc.id}</span>
                <div className="flex items-center gap-1.5">
                  <IncidentSeverityBadge severity={inc.severity} size="xs" />
                  <IncidentStatusBadge status={inc.status} size="xs" />
                </div>
              </div>
              <p className="mt-2 text-xs font-semibold text-navy-900">{inc.title}</p>
              <div className="mt-2 flex items-center justify-between text-[11px] text-silver-600">
                <span className="truncate">{inc.affectedApi}</span>
                <span className="shrink-0">{formatRelativeTime(inc.updatedAt)}</span>
              </div>
            </button>
          ))}
        </div>
      </ChartCard>
    </div>
  );
}

export default IncidentOverview;
