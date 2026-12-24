import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { ChartCard } from '@/components/common';

function UptimeTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-silver-200 bg-white px-3 py-2 shadow-popover text-xs">
      <p className="font-semibold text-navy-900 mb-1">{label}</p>
      <p className="text-emerald-700 font-semibold tabular-nums">Uptime: {payload[0].value}%</p>
    </div>
  );
}

export function UptimeTrendChart({ data, rangeLabel }) {
  return (
    <ChartCard
      title="API Uptime Trend"
      subtitle={`Simulated availability vs 99.90% SLA target (${rangeLabel})`}
    >
      <div className="h-[240px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="uptimeGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0.01} />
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
              domain={[99.5, 100]}
              tick={{ fill: '#64748B', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              unit="%"
            />
            <Tooltip content={<UptimeTooltip />} />
            <ReferenceLine y={99.9} stroke="#94A3B8" strokeDasharray="4 4" />
            <Area
              type="monotone"
              dataKey="uptime"
              stroke="#10B981"
              strokeWidth={2.2}
              fill="url(#uptimeGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

export default UptimeTrendChart;
