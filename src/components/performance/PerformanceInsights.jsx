import { Activity, AlertOctagon, CheckCircle2, Gauge, Sparkles, TrendingUp } from 'lucide-react';
import { cn } from '@/utils/cn';

const CATEGORY_META = {
  'latency-spike': { icon: TrendingUp, cls: 'bg-rose-50 text-rose-600 border-rose-200' },
  'high-error': { icon: AlertOctagon, cls: 'bg-rose-50 text-rose-600 border-rose-200' },
  slowest: { icon: Gauge, cls: 'bg-amber-50 text-amber-600 border-amber-200' },
  traffic: { icon: Activity, cls: 'bg-sky-50 text-sky-600 border-sky-200' },
  improved: { icon: CheckCircle2, cls: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
};

export function PerformanceInsights({ insights = [] }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-violet-200 bg-violet-50/50 px-4 py-3 text-xs text-violet-900">
        <Sparkles className="h-4 w-4 shrink-0 text-violet-600" aria-hidden="true" />
        <span>
          <strong>Simulated Insights (Not AI-Generated):</strong> These deterministic observations
          are computed strictly from Phase 7 mock data for UI demonstration.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {insights.map((item) => {
          const meta = CATEGORY_META[item.category] || CATEGORY_META.traffic;
          const Icon = meta.icon;
          return (
            <div key={item.id} className="surface-card p-5 flex items-start gap-3.5">
              <div
                className={cn(
                  'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border',
                  meta.cls
                )}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <span className="inline-block rounded-full bg-silver-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-silver-700">
                  {item.severity} · Simulated
                </span>
                <h3 className="mt-1.5 text-sm font-bold text-navy-900">{item.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-silver-700">{item.detail}</p>
                <p className="mt-2 font-mono text-[11px] font-medium text-violet-700">{item.api}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default PerformanceInsights;
