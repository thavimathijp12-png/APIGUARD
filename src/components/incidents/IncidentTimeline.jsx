import {
  AlertTriangle,
  CheckCircle2,
  MessageSquare,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { cn } from '@/utils/cn';

const TYPE_META = {
  created: { icon: ShieldAlert, cls: 'bg-rose-50 text-rose-600 ring-rose-200' },
  severity: { icon: AlertTriangle, cls: 'bg-amber-50 text-amber-600 ring-amber-200' },
  status: { icon: RefreshCw, cls: 'bg-violet-50 text-violet-600 ring-violet-200' },
  assigned: { icon: UserCheck, cls: 'bg-navy-50 text-navy-700 ring-navy-200' },
  comment: { icon: MessageSquare, cls: 'bg-sky-50 text-sky-600 ring-sky-200' },
  resolved: { icon: CheckCircle2, cls: 'bg-emerald-50 text-emerald-600 ring-emerald-200' },
  reopened: { icon: RotateCcw, cls: 'bg-orange-50 text-orange-600 ring-orange-200' },
};

function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function IncidentTimeline({ items = [] }) {
  if (!items.length) {
    return (
      <p className="rounded-xl border border-dashed border-silver-300 py-6 text-center text-xs text-silver-500">
        No activity recorded yet.
      </p>
    );
  }

  return (
    <ol className="relative space-y-4 before:absolute before:bottom-2 before:left-[13px] before:top-2 before:w-px before:bg-silver-200">
      {items.map((item) => {
        const meta = TYPE_META[item.type] || TYPE_META.status;
        const Icon = meta.icon;
        return (
          <li key={item.id} className="relative flex items-start gap-3">
            <div
              className={cn(
                'relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ring-1 bg-white',
                meta.cls
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1 pt-0.5 text-xs">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-semibold text-navy-900">{item.actor}</span>
                <span className="text-[10px] text-silver-500">{formatDate(item.timestamp)}</span>
              </div>
              <p className="mt-0.5 text-silver-700 leading-relaxed">{item.message}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export default IncidentTimeline;
