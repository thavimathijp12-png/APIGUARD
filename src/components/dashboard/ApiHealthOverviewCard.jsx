import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { ChartCard } from '@/components/common';

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-silver-200 bg-white px-3 py-2 shadow-popover text-xs">
      <p className="font-semibold text-navy-900">{item.name} APIs</p>
      <p className="mt-0.5 text-silver-700 tabular-nums">
        {item.count} endpoints ({item.percentage}%)
      </p>
    </div>
  );
}

export function ApiHealthOverviewCard({ data }) {
  const total = data.reduce((sum, item) => sum + item.count, 0);
  const healthyItem = data.find((d) => d.name === 'Healthy');

  return (
    <ChartCard
      title="API Health Overview"
      subtitle="Live status distribution across monitored endpoints"
      footer={
        <div className="flex items-center justify-between">
          <span>Active health checks every 60s</span>
          <span className="font-semibold text-emerald-700 tabular-nums">
            {healthyItem?.percentage ?? 0}% Healthy
          </span>
        </div>
      }
    >
      <div className="flex flex-col items-center">
        <div className="relative h-[196px] w-full max-w-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="count"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={62}
                outerRadius={86}
                paddingAngle={3}
                stroke="none"
              >
                {data.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold tracking-tight text-navy-900 tabular-nums">
              {total}
            </span>
            <span className="text-[11px] font-medium text-silver-600">Total APIs</span>
          </div>
        </div>

        <div className="mt-4 w-full space-y-2.5">
          {data.map((item) => (
            <div key={item.name} className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />
                <span className="text-xs font-medium text-navy-900">{item.name}</span>
              </div>
              <div className="flex items-center gap-3 text-xs tabular-nums">
                <span className="font-semibold text-navy-900">{item.count}</span>
                <span className="w-12 text-right text-silver-600">{item.percentage}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </ChartCard>
  );
}

export default ApiHealthOverviewCard;
