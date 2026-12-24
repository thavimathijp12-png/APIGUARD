import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { ChartCard } from '@/components/common';

function LatencyTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-silver-200 bg-white px-3 py-2 shadow-popover text-xs space-y-1">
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

export function ResponseTimeChart({ data, rangeLabel }) {
  return (
    <ChartCard
      title="Response Time Trend"
      subtitle={`Simulated average & P95 latency (${rangeLabel})`}
    >
      <div className="h-[240px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="monP95" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#7C3AED" stopOpacity={0.01} />
              </linearGradient>
              <linearGradient id="monAvg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0B132B" stopOpacity={0.14} />
                <stop offset="95%" stopColor="#0B132B" stopOpacity={0.01} />
              </linearGradient>
            </defs>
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
            <Area
              type="monotone"
              dataKey="p95Ms"
              name="P95"
              stroke="#7C3AED"
              strokeWidth={2.2}
              fill="url(#monP95)"
            />
            <Area
              type="monotone"
              dataKey="avgMs"
              name="Average"
              stroke="#0B132B"
              strokeWidth={2.2}
              fill="url(#monAvg)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

export default ResponseTimeChart;
