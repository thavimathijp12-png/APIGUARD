import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Clock } from 'lucide-react';
import { Button, ChartCard } from '@/components/common';
import { MonitoringStatusBadge } from './MonitoringStatusBadge';
import {
  MONITORING_ACTIVITY_SERIES,
  MONITORING_RESPONSE_TREND,
  RECENT_MONITORING_ACTIVITY,
  UPTIME_TREND_DATA,
} from '@/data/monitoringData';
import { formatLatency, formatRelativeTime } from '@/utils/formatters';
import { UptimeTrendChart } from './UptimeTrendChart';
import { ResponseTimeChart } from './ResponseTimeChart';

export function MonitoringOverview({
  apis,
  history,
  schedules,
  range,
  onSelectApi,
  onNavigateTab,
}) {
  const rangeLabel =
    range === '24h' ? 'Last 24 hours' : range === '7d' ? 'Last 7 days' : 'Last 30 days';

  const healthDist = [
    {
      name: 'Healthy',
      value: apis.filter((a) => a.healthStatus === 'Healthy').length,
      color: '#10B981',
    },
    {
      name: 'Degraded',
      value: apis.filter((a) => a.healthStatus === 'Degraded').length,
      color: '#F59E0B',
    },
    { name: 'Down', value: apis.filter((a) => a.healthStatus === 'Down').length, color: '#EF4444' },
    {
      name: 'Paused',
      value: apis.filter((a) => a.healthStatus === 'Paused').length,
      color: '#94A3B8',
    },
  ].filter((d) => d.value > 0);

  const recentFailures = history
    .filter((h) => h.result === 'Down' || h.result === 'Degraded')
    .slice(0, 4);
  const activeSchedules = schedules.filter((s) => s.enabled);

  return (
    <div className="space-y-5">
      {/* Primary Charts */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <UptimeTrendChart
          data={UPTIME_TREND_DATA[range] || UPTIME_TREND_DATA['24h']}
          rangeLabel={rangeLabel}
        />
        <ResponseTimeChart
          data={MONITORING_RESPONSE_TREND[range] || MONITORING_RESPONSE_TREND['24h']}
          rangeLabel={rangeLabel}
        />
      </div>

      {/* Distribution + Monitoring Activity */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <ChartCard title="API Health Distribution" subtitle="Current simulated health breakdown">
          <div className="flex flex-col items-center">
            <div className="relative h-[180px] w-full max-w-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={healthDist}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={78}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {healthDist.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-bold text-navy-900 tabular-nums">{apis.length}</span>
                <span className="text-[10px] text-silver-600">Endpoints</span>
              </div>
            </div>
            <div className="mt-3 w-full space-y-1.5 text-xs">
              {healthDist.map((d) => (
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

        <div className="xl:col-span-2">
          <ChartCard title="Monitoring Activity" subtitle="Simulated probe volume by outcome">
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={MONITORING_ACTIVITY_SERIES}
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
                    dataKey="healthy"
                    name="Healthy"
                    fill="#162246"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                  />
                  <Bar
                    dataKey="degraded"
                    name="Degraded"
                    fill="#F59E0B"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={16}
                  />
                  <Bar
                    dataKey="down"
                    name="Down"
                    fill="#EF4444"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={16}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      </div>

      {/* Lists Grid */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* Currently Monitored Endpoints */}
        <ChartCard
          title="Currently Monitored Endpoints"
          subtitle="Quick snapshot of active monitors"
          bodyClassName="p-3"
          action={
            <Button variant="ghost" size="sm" onClick={() => onNavigateTab('apis')}>
              View all
            </Button>
          }
        >
          <div className="space-y-2">
            {apis
              .filter((a) => a.monitoringEnabled)
              .slice(0, 5)
              .map((api) => (
                <button
                  key={api.id}
                  type="button"
                  onClick={() => onSelectApi(api)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-silver-200/80 bg-white px-3.5 py-2.5 text-left transition-colors hover:border-violet-300 hover:bg-violet-50/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-navy-900">{api.name}</p>
                    <p className="truncate font-mono text-[10px] text-silver-600">{api.url}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-[11px] font-medium text-navy-800 tabular-nums">
                      {api.avgResponseTimeMs > 0 ? formatLatency(api.avgResponseTimeMs) : '—'}
                    </span>
                    <MonitoringStatusBadge status={api.healthStatus} size="xs" />
                  </div>
                </button>
              ))}
          </div>
        </ChartCard>

        {/* Recent Failures */}
        <ChartCard
          title="Recent Monitoring Failures"
          subtitle="Latest simulated degraded & down alerts"
          bodyClassName="p-3"
          action={
            <Button variant="ghost" size="sm" onClick={() => onNavigateTab('history')}>
              History
            </Button>
          }
        >
          {recentFailures.length === 0 ? (
            <p className="py-8 text-center text-xs text-silver-600">
              No recent monitoring failures.
            </p>
          ) : (
            <div className="space-y-2">
              {recentFailures.map((fail) => (
                <div
                  key={fail.id}
                  className="rounded-xl border border-silver-200/80 bg-white p-3 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-navy-900 truncate">
                      {fail.apiName}
                    </span>
                    <MonitoringStatusBadge status={fail.result} size="xs" />
                  </div>
                  <p className="text-[11px] text-silver-700">{fail.errorMessage}</p>
                  <div className="flex items-center justify-between text-[10px] text-silver-500">
                    <span>
                      HTTP {fail.statusCode} · {formatLatency(fail.responseTimeMs)}
                    </span>
                    <span>{formatRelativeTime(fail.timestamp)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ChartCard>

        {/* Recent Monitoring Activity */}
        <ChartCard title="Recent Monitoring Activity" subtitle="Latest simulated probe events">
          <ul className="space-y-3">
            {RECENT_MONITORING_ACTIVITY.map((item) => (
              <li key={item.id} className="flex items-start gap-2.5 text-xs">
                <span
                  className={
                    item.type === 'healthy'
                      ? 'mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500'
                      : item.type === 'degraded'
                        ? 'mt-1.5 h-2 w-2 shrink-0 rounded-full bg-amber-500'
                        : 'mt-1.5 h-2 w-2 shrink-0 rounded-full bg-rose-500'
                  }
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-semibold text-navy-900 truncate">{item.title}</p>
                    <span className="shrink-0 text-[10px] text-silver-500">{item.time}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-silver-600">{item.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </ChartCard>

        {/* Active Monitoring Schedules */}
        <ChartCard
          title="Active Monitoring Schedules"
          subtitle="Simulated scheduler intervals (UI demo)"
          bodyClassName="p-3"
          action={
            <Button variant="ghost" size="sm" onClick={() => onNavigateTab('schedules')}>
              Manage
            </Button>
          }
        >
          <div className="space-y-2">
            {activeSchedules.map((sch) => (
              <div
                key={sch.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-silver-200/80 bg-white px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-navy-900">{sch.name}</p>
                  <p className="text-[11px] text-silver-600">
                    {sch.environment} · {sch.apiCount} APIs
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700 shrink-0">
                  <Clock className="h-3 w-3" />
                  Every {sch.interval}
                </span>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>
    </div>
  );
}

export default MonitoringOverview;
