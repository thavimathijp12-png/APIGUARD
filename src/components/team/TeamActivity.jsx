import { Mail, Power, Shield, Trash2, UserPlus, XCircle } from 'lucide-react';
import { formatRelativeTime } from '@/utils/formatters';
import { cn } from '@/utils/cn';

const TYPE_META = {
  added: { icon: UserPlus, cls: 'bg-emerald-50 text-emerald-600 ring-emerald-200' },
  role: { icon: Shield, cls: 'bg-violet-50 text-violet-600 ring-violet-200' },
  invited: { icon: Mail, cls: 'bg-sky-50 text-sky-600 ring-sky-200' },
  cancelled: { icon: XCircle, cls: 'bg-amber-50 text-amber-600 ring-amber-200' },
  status: { icon: Power, cls: 'bg-navy-50 text-navy-700 ring-navy-200' },
  removed: { icon: Trash2, cls: 'bg-rose-50 text-rose-600 ring-rose-200' },
};

export function TeamActivity({ items = [] }) {
  return (
    <div className="surface-card p-6">
      <h3 className="text-sm font-bold text-navy-900 mb-4">Team Activity Log</h3>
      <ol className="relative space-y-4 before:absolute before:bottom-2 before:left-[13px] before:top-2 before:w-px before:bg-silver-200">
        {items.map((item) => {
          const meta = TYPE_META[item.type] || TYPE_META.role;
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
                  <span className="text-[10px] text-silver-500">
                    {formatRelativeTime(item.timestamp)}
                  </span>
                </div>
                <p className="mt-0.5 text-silver-700">{item.message}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default TeamActivity;
