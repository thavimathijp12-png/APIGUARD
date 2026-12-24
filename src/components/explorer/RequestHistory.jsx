import { useState, useMemo } from 'react';
import { Clock, Trash2 } from 'lucide-react';
import { Button, ConfirmDialog, SearchInput, Select } from '@/components/common';
import { ApiMethodBadge } from '@/components/registry';
import { formatLatency, formatRelativeTime } from '@/utils/formatters';
import { cn } from '@/utils/cn';

const METHOD_OPTIONS = [
  { value: 'ALL', label: 'All Methods' },
  { value: 'GET', label: 'GET' },
  { value: 'POST', label: 'POST' },
  { value: 'PUT', label: 'PUT' },
  { value: 'PATCH', label: 'PATCH' },
  { value: 'DELETE', label: 'DELETE' },
];

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'All Status' },
  { value: '2XX', label: '2xx Success' },
  { value: '4XX', label: '4xx Client Error' },
  { value: '5XX', label: '5xx Server Error' },
  { value: 'ERR', label: 'Network Error' },
];

function getStatusPillClass(status) {
  if (status >= 200 && status < 300) return 'text-emerald-700 bg-emerald-50';
  if (status >= 400 && status < 500) return 'text-amber-700 bg-amber-50';
  return 'text-rose-700 bg-rose-50';
}

export function RequestHistory({ history = [], onSelectRecord, onClearHistory }) {
  const [search, setSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return history.filter((item) => {
      if (methodFilter !== 'ALL' && item.method !== methodFilter) return false;
      if (statusFilter === '2XX' && !(item.status >= 200 && item.status < 300)) return false;
      if (statusFilter === '4XX' && !(item.status >= 400 && item.status < 500)) return false;
      if (statusFilter === '5XX' && item.status < 500) return false;
      if (statusFilter === 'ERR' && item.status !== 0) return false;
      if (q && !item.url.toLowerCase().includes(q) && !item.method.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [history, search, methodFilter, statusFilter]);

  return (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b border-silver-100 space-y-2.5">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search history..."
          ariaLabel="Search request history"
          inputClassName="h-8 text-xs"
        />
        <div className="grid grid-cols-2 gap-2">
          <Select
            aria-label="Filter history by method"
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            options={METHOD_OPTIONS}
            selectClassName="h-8 text-[11px]"
          />
          <Select
            aria-label="Filter history by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={STATUS_OPTIONS}
            selectClassName="h-8 text-[11px]"
          />
        </div>
        {history.length > 0 && (
          <div className="flex items-center justify-between pt-0.5 text-[11px] text-silver-600">
            <span>{filtered.length} records</span>
            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              className="inline-flex items-center gap-1 font-medium text-rose-600 hover:text-rose-700"
            >
              <Trash2 className="h-3 w-3" />
              Clear all
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-2.5 space-y-2 max-h-[520px] custom-scrollbar">
        {filtered.length === 0 ? (
          <div className="py-10 text-center text-xs text-silver-600 px-3">
            <Clock className="mx-auto mb-2 h-5 w-5 text-silver-400" />
            {history.length === 0
              ? 'No requests executed in this session yet.'
              : 'No history records match your filters.'}
          </div>
        ) : (
          filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectRecord(item)}
              className="w-full rounded-xl border border-silver-200/80 bg-white p-2.5 text-left transition-all hover:border-violet-300 hover:bg-violet-50/40"
            >
              <div className="flex items-center justify-between gap-2">
                <ApiMethodBadge method={item.method} size="xs" />
                <div className="flex items-center gap-1.5 text-[10px] tabular-nums">
                  <span
                    className={cn(
                      'rounded px-1.5 py-0.5 font-mono font-bold',
                      getStatusPillClass(item.status)
                    )}
                  >
                    {item.status > 0 ? item.status : 'ERR'}
                  </span>
                  <span className="text-silver-500">{formatLatency(item.durationMs)}</span>
                </div>
              </div>
              <p
                className="mt-1.5 truncate font-mono text-[11px] text-navy-900"
                title={item.url}
              >
                {item.url}
              </p>
              <div className="mt-1 flex items-center justify-between text-[10px] text-silver-500">
                <span>{item.environment}</span>
                <span>{formatRelativeTime(item.timestamp)}</span>
              </div>
            </button>
          ))
        )}
      </div>

      <ConfirmDialog
        isOpen={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        onConfirm={() => {
          setConfirmClearOpen(false);
          onClearHistory();
        }}
        title="Clear request history?"
        description="This removes all session request history records from the explorer view."
        confirmLabel="Clear history"
      />
    </div>
  );
}

export default RequestHistory;
