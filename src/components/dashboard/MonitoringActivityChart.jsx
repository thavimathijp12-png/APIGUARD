import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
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
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
              {entry.name}
            </span>
            <span className="font-semibold text-navy-900 tabular-nums">
              {entry.value.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MonitoringActivityChart({ data, rangeLabel }) {
  return (
    <ChartCard
      title="API Monitoring Activity"
      subtitle={`Synthetic probe checks and outcome volume (${rangeLabel})`}
      action={
        <div className="hidden sm:flex items-center gap-3 text-[11px] text-silver-700">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-navy-800" />
            Successful
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-amber-500" />
            Warnings
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-rose-500" />
            Failed
          </span>
        </div>
      }
    >
      <div className="h-[245px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: '#64748B', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              dy={8}
            />
            <YAxis tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#F1F5F9' }} />
            <Bar
              dataKey="successful"
              name="Successful"
              fill="#162246"
              radius={[5, 5, 0, 0]}
              maxBarSize={32}
            />
            <Bar
              dataKey="warnings"
              name="Warnings"
              fill="#F59E0B"
              radius={[5, 5, 0, 0]}
              maxBarSize={16}
            />
            <Bar
              dataKey="failed"
              name="Failed"
              fill="#EF4444"
              radius={[5, 5, 0, 0]}
              maxBarSize={16}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

export default MonitoringActivityChart;
