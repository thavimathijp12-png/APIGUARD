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
import { ChartCard } from '@/components/common';

export function ErrorRateChart({ analytics }) {
  if (!analytics) return null;

  return (
    <div className="space-y-5">
      {/* Error Summary Tiles */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="surface-card p-4">
          <p className="text-xs font-medium text-silver-600">Overall Error Rate</p>
          <p className="mt-1.5 text-2xl font-bold text-rose-600 tabular-nums">
            {analytics.overallErrorRate.toFixed(2)}%
          </p>
        </div>
        <div className="surface-card p-4">
          <p className="text-xs font-medium text-silver-600">HTTP 4xx Errors</p>
          <p className="mt-1.5 text-2xl font-bold text-amber-600 tabular-nums">
            {analytics.totals.err4xx.toLocaleString()}
          </p>
        </div>
        <div className="surface-card p-4">
          <p className="text-xs font-medium text-silver-600">HTTP 5xx Errors</p>
          <p className="mt-1.5 text-2xl font-bold text-rose-600 tabular-nums">
            {analytics.totals.err5xx.toLocaleString()}
          </p>
        </div>
        <div className="surface-card p-4">
          <p className="text-xs font-medium text-silver-600">Timeout Failures</p>
          <p className="mt-1.5 text-2xl font-bold text-violet-700 tabular-nums">
            {analytics.totals.timeouts.toLocaleString()}
          </p>
        </div>
        <div className="surface-card p-4">
          <p className="text-xs font-medium text-silver-600">Network Failures</p>
          <p className="mt-1.5 text-2xl font-bold text-navy-900 tabular-nums">
            {analytics.totals.network.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Trend & Distribution */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <ChartCard
          title="Error Trends Over Time"
          subtitle="Simulated 4xx, 5xx, timeout & network errors"
        >
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.trend} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="err4xx" name="4xx" stackId="a" fill="#F59E0B" />
                <Bar dataKey="err5xx" name="5xx" stackId="a" fill="#EF4444" />
                <Bar dataKey="timeouts" name="Timeouts" stackId="a" fill="#7C3AED" />
                <Bar
                  dataKey="network"
                  name="Network"
                  stackId="a"
                  fill="#0B132B"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Error Distribution by Status Code"
          subtitle="Simulated HTTP status code breakdown"
        >
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics.byStatusCode}
                layout="vertical"
                margin={{ top: 8, right: 16, left: 24, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="code"
                  tick={{ fill: '#334155', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  width={108}
                />
                <Tooltip />
                <Bar
                  dataKey="count"
                  name="Count"
                  fill="#EF4444"
                  radius={[0, 4, 4, 0]}
                  maxBarSize={20}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Most Error-Prone APIs */}
      <ChartCard
        title="Most Error-Prone APIs"
        subtitle="Endpoints ranked by highest simulated error rate"
      >
        <div className="space-y-2.5">
          {analytics.errorProneApis.map((api) => (
            <div
              key={api.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-silver-200/80 bg-silver-50/60 px-4 py-2.5 text-xs"
            >
              <div className="min-w-0">
                <p className="font-semibold text-navy-900 truncate">{api.name}</p>
                <p className="font-mono text-[10px] text-silver-600 truncate">{api.endpoint}</p>
              </div>
              <span className="rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 font-mono text-[11px] font-bold text-rose-700 tabular-nums">
                {api.errorRate.toFixed(2)}% err
              </span>
            </div>
          ))}
        </div>
      </ChartCard>
    </div>
  );
}

export default ErrorRateChart;
