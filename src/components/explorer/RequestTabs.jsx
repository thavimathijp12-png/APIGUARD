import { cn } from '@/utils/cn';

export function RequestTabs({ activeTab, onChange, counts = {} }) {
  const tabs = [
    { id: 'params', label: 'Params', count: counts.params || 0 },
    { id: 'headers', label: 'Headers', count: counts.headers || 0 },
    { id: 'body', label: 'Body', dot: Boolean(counts.hasBody) },
    { id: 'auth', label: 'Authorization', dot: Boolean(counts.hasAuth) },
  ];

  return (
    <div
      role="tablist"
      aria-label="Request configuration tabs"
      className="flex flex-wrap items-center gap-1 border-b border-silver-200 px-4 pt-2"
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={cn(
              'relative inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold transition-colors',
              isActive
                ? 'text-violet-700'
                : 'text-silver-700 hover:text-navy-900'
            )}
          >
            <span>{tab.label}</span>
            {tab.count > 0 && (
              <span className="rounded-full bg-violet-100 px-1.5 py-0.5 text-[10px] font-bold text-violet-700 tabular-nums">
                {tab.count}
              </span>
            )}
            {tab.dot && (
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            )}
            {isActive && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-t-full bg-violet-600" />
            )}
          </button>
        );
      })}
    </div>
  );
}

export default RequestTabs;
