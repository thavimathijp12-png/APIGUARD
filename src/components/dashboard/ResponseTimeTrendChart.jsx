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

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-silver-200 bg-white px-3.5 py-2.5 shadow-popover text-xs">
      <p className="font-semibold text-navy-900 mb-1.5">{label}</p>
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-silver-700">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-navy-900 tabular-nums">
              {entry.value} ms
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ResponseTimeTrendChart({ data, rangeLabel }) {
  return (
    <ChartCard
      title="Response Time Trend"
      subtitle={`Average vs P95 latency across registered APIs (${rangeLabel})`}
      action={
        <div className="flex items-center gap-3 text-[11px] text-silver-700">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-violet-600" />
            P95 Latency
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-navy-800" />
            Average
          </span>
        </div>
      }
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>Dashed line indicates SLA baseline threshold</span>
          <span className="font-medium text-navy-900 tabular-nums">Target: &lt; 200 ms avg</span>
        </div>
      }
    >
      <div className="h-[270px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="p95Grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#7C3AED" stopOpacity={0.01} />
              </linearGradient>
              <linearGradient id="avgGrad" x1="0" y1="0" x2="0" y2="1">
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
              dy={8}
            />
            <YAxis
              tick={{ fill: '#64748B', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              unit="ms"
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine
              y={data[0]?.baselineMs ?? 150}
              stroke="#94A3B8"
              strokeDasharray="4 4"
            />
            <Area
              type="monotone"
              dataKey="p95Ms"
              name="P95 Latency"
              stroke="#7C3AED"
              strokeWidth={2.2}
              fill="url(#p95Grad)"
              activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }}
            />
            <Area
              type="monotone"
              dataKey="avgMs"
              name="Average"
              stroke="#0B132B"
              strokeWidth={2.2}
              fill="url(#avgGrad)"
              activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

export default ResponseTimeTrendChart;
