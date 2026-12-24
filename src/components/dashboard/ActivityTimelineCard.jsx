import { AlertTriangle, CheckCircle2, Database, FileBarChart2, FlaskConical } from 'lucide-react';
import { ChartCard } from '@/components/common';
import { cn } from '@/utils/cn';

const TYPE_META = {
  incident: {
    icon: AlertTriangle,
    className: 'bg-rose-50 text-rose-600 ring-rose-200/80',
  },
  test: {
    icon: FlaskConical,
    className: 'bg-violet-50 text-violet-600 ring-violet-200/80',
  },
  registry: {
    icon: Database,
    className: 'bg-navy-50 text-navy-700 ring-navy-200/80',
  },
  resolved: {
    icon: CheckCircle2,
    className: 'bg-emerald-50 text-emerald-600 ring-emerald-200/80',
  },
  report: {
    icon: FileBarChart2,
    className: 'bg-sky-50 text-sky-600 ring-sky-200/80',
  },
};

export function ActivityTimelineCard({ items }) {
  return (
    <ChartCard
      title="Recent Activity Timeline"
      subtitle="Latest operational events across your workspace"
    >
      <ol className="relative space-y-5 before:absolute before:bottom-2 before:left-[15px] before:top-2 before:w-px before:bg-silver-200">
        {items.map((item) => {
          const meta = TYPE_META[item.type] || TYPE_META.registry;
          const Icon = meta.icon;
          return (
            <li key={item.id} className="relative flex items-start gap-3.5 pl-1">
              <div
                className={cn(
                  'relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ring-1 bg-white',
                  meta.className
                )}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1 pt-0.5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                  <p className="text-xs leading-snug text-navy-900">
                    <span className="font-semibold">{item.actor}</span>{' '}
                    <span className="text-silver-700">{item.action}</span>{' '}
                    <span className="font-medium text-violet-700">{item.target}</span>
                  </p>
                  <span className="shrink-0 text-[10px] font-medium text-silver-500">
                    {item.time}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-silver-600">
                  {item.detail}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </ChartCard>
  );
}

export default ActivityTimelineCard;
