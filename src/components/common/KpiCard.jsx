import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { cn } from '@/utils/cn';

const TONE_MAP = {
  navy: 'bg-navy-50 text-navy-800 ring-navy-200/70',
  violet: 'bg-violet-50 text-violet-700 ring-violet-200/70',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200/70',
  rose: 'bg-rose-50 text-rose-700 ring-rose-200/70',
  amber: 'bg-amber-50 text-amber-700 ring-amber-200/70',
};

export function KpiCard({
  label,
  value,
  change,
  changeLabel,
  trend = 'up',
  tone = 'violet',
  icon: Icon,
  className,
}) {
  const isPositive = trend === 'up' || trend === 'down-good';
  const showDownArrow = trend === 'down' || trend === 'down-good';

  return (
    <div
      className={cn(
        'surface-card group p-5 transition-all duration-200 hover:shadow-card-hover hover:border-silver-300',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-silver-700 truncate">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-navy-900 tabular-nums">
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 transition-transform duration-200 group-hover:scale-105',
              TONE_MAP[tone] || TONE_MAP.violet
            )}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        )}
      </div>

      {(change || changeLabel) && (
        <div className="mt-3.5 flex items-center gap-2 text-xs">
          {change && (
            <span
              className={cn(
                'inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-semibold tabular-nums',
                isPositive
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-rose-50 text-rose-700'
              )}
            >
              {showDownArrow ? (
                <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {change}
            </span>
          )}
          {changeLabel && <span className="text-silver-600 truncate">{changeLabel}</span>}
        </div>
      )}
    </div>
  );
}

export default KpiCard;
