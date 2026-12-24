import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { ChartCard } from '@/components/common';

function LatencyTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-silver-200 bg-white px-3.5 py-2.5 shadow-popover text-xs space-y-1">
      <p className="font-semibold text-navy-900">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-silver-700">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
            {entry.name}
          </span>
          <span className="font-semibold text-navy-900 tabular-nums">{entry.value} ms</span>
        </div>
      ))}
    </div>
  );
}

export function LatencyTrendChart({
  data = [],
  title = 'Latency Percentiles Trend',
  subtitle = 'Simulated P50, P90, P95, P99, and average latency (MOCK DATA)',
  showPercentiles = true,
}) {
  return (
    <ChartCard title={title} subtitle={subtitle}>
      <div className="h-[275px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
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
              unit="ms"
            />
            <Tooltip content={<LatencyTooltip />} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Line
              type="monotone"
              dataKey="avgMs"
              name="Avg"
              stroke="#0B132B"
              strokeWidth={2.2}
              dot={{ r: 2.5 }}
            />
            {showPercentiles && (
              <>
                <Line
                  type="monotone"
                  dataKey="p50Ms"
                  name="P50"
                  stroke="#10B981"
                  strokeWidth={1.8}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="p90Ms"
                  name="P90"
                  stroke="#0EA5E9"
                  strokeWidth={1.8}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="p95Ms"
                  name="P95"
                  stroke="#7C3AED"
                  strokeWidth={2.2}
                  dot={{ r: 2.5 }}
                />
                <Line
                  type="monotone"
                  dataKey="p99Ms"
                  name="P99"
                  stroke="#EF4444"
                  strokeWidth={1.8}
                  strokeDasharray="4 4"
                  dot={false}
                />
              </>
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

export default LatencyTrendChart;
