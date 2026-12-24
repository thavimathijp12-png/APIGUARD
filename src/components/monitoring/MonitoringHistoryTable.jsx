import { useState, useMemo, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import { Button, DataTable, Modal, SearchInput, Select } from '@/components/common';
import { MonitoringStatusBadge } from './MonitoringStatusBadge';
import { formatLatency, formatRelativeTime } from '@/utils/formatters';

export function MonitoringHistoryTable({ history }) {
  const [search, setSearch] = useState('');
  const [apiFilter, setApiFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dateRange, setDateRange] = useState('ALL');
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState(null);
  const pageSize = 6;

  const apiOptions = useMemo(() => {
    const names = Array.from(new Set(history.map((h) => h.apiName)));
    return [{ value: 'ALL', label: 'All APIs' }, ...names.map((n) => ({ value: n, label: n }))];
  }, [history]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const now = Date.now();
    return history.filter((item) => {
      if (apiFilter !== 'ALL' && item.apiName !== apiFilter) return false;
      if (statusFilter !== 'ALL' && item.result !== statusFilter) return false;
      if (dateRange !== 'ALL') {
        const diffHours = (now - new Date(item.timestamp).getTime()) / (1000 * 60 * 60);
        if (dateRange === '24h' && diffHours > 24) return false;
        if (dateRange === '7d' && diffHours > 24 * 7) return false;
      }
      if (
        q &&
        !item.id.toLowerCase().includes(q) &&
        !item.apiName.toLowerCase().includes(q) &&
        !item.endpoint.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [history, search, apiFilter, statusFilter, dateRange]);

  useEffect(() => setPage(1), [search, apiFilter, statusFilter, dateRange]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const columns = [
    {
      key: 'id',
      header: 'Check ID',
      sortable: true,
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-navy-700">{row.id}</span>
      ),
    },
    {
      key: 'endpoint',
      header: 'API Endpoint',
      sortable: true,
      render: (row) => (
        <div className="max-w-[260px]">
          <p className="truncate text-xs font-semibold text-navy-900">{row.apiName}</p>
          <p className="truncate font-mono text-[10px] text-silver-600">{row.endpoint}</p>
        </div>
      ),
    },
    {
      key: 'timestamp',
      header: 'Timestamp',
      sortable: true,
      sortValue: (row) => new Date(row.timestamp).getTime(),
      render: (row) => (
        <span className="text-xs text-silver-600 whitespace-nowrap">
          {formatRelativeTime(row.timestamp)}
        </span>
      ),
    },
    {
      key: 'statusCode',
      header: 'HTTP Status',
      sortable: true,
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-navy-900">{row.statusCode}</span>
      ),
    },
    {
      key: 'responseTimeMs',
      header: 'Response Time',
      sortable: true,
      align: 'right',
      render: (row) => (
        <span className="font-mono text-xs text-navy-900 tabular-nums">
          {formatLatency(row.responseTimeMs)}
        </span>
      ),
    },
    {
      key: 'result',
      header: 'Result',
      sortable: true,
      render: (row) => <MonitoringStatusBadge status={row.result} size="xs" />,
    },
    {
      key: 'errorMessage',
      header: 'Error Message',
      render: (row) => (
        <span
          className="block max-w-[200px] truncate text-xs text-silver-700"
          title={row.errorMessage || 'None'}
        >
          {row.errorMessage || '—'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setDetail(row);
          }}
          aria-label={`View ${row.id}`}
          className="rounded-lg p-1.5 text-silver-600 hover:bg-violet-50 hover:text-violet-700"
        >
          <Eye className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="surface-card p-4 flex flex-col gap-2.5 lg:flex-row lg:items-center">
        <div className="flex-1">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search check ID, API name, or endpoint..."
            ariaLabel="Search monitoring history"
          />
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:flex">
          <div className="lg:w-48">
            <Select
              aria-label="Filter by API"
              value={apiFilter}
              onChange={(e) => setApiFilter(e.target.value)}
              options={apiOptions}
            />
          </div>
          <div className="lg:w-36">
            <Select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: 'ALL', label: 'All Results' },
                { value: 'Healthy', label: 'Healthy' },
                { value: 'Degraded', label: 'Degraded' },
                { value: 'Down', label: 'Down' },
              ]}
            />
          </div>
          <div className="lg:w-36">
            <Select
              aria-label="Filter by date range"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              options={[
                { value: 'ALL', label: 'All Dates' },
                { value: '24h', label: 'Last 24h' },
                { value: '7d', label: 'Last 7d' },
              ]}
            />
          </div>
        </div>
      </div>

      <div className="surface-card overflow-hidden">
        <DataTable
          columns={columns}
          data={paginated}
          onRowClick={setDetail}
          emptyTitle="No monitoring history found"
          emptyDescription="Try widening your filters or trigger a simulated probe."
        />
        {filtered.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-silver-100 bg-silver-50/60 px-5 py-3 text-xs">
            <span className="text-silver-700 tabular-nums">
              Page <strong className="text-navy-900">{page}</strong> of {totalPages} ·{' '}
              {filtered.length} checks
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={ChevronLeft}
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                Prev
              </Button>
              <Button
                variant="secondary"
                size="sm"
                rightIcon={ChevronRight}
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(detail)}
        onClose={() => setDetail(null)}
        size="sm"
        title={detail ? `${detail.id} — Check Details` : ''}
        description="SIMULATED MONITORING RECORD"
        footer={
          <Button variant="secondary" size="sm" onClick={() => setDetail(null)}>
            Close
          </Button>
        }
      >
        {detail && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-navy-900">{detail.apiName}</span>
              <MonitoringStatusBadge status={detail.result} size="xs" />
            </div>
            <p className="break-all rounded-lg bg-navy-950 p-3 font-mono text-[11px] text-violet-200">
              {detail.endpoint}
            </p>
            <div className="grid grid-cols-2 gap-2 rounded-xl border border-silver-200 bg-silver-50/70 p-3">
              <div>
                <span className="text-silver-500">HTTP Status:</span>{' '}
                <strong className="font-mono">{detail.statusCode}</strong>
              </div>
              <div>
                <span className="text-silver-500">Latency:</span>{' '}
                <strong className="font-mono">{formatLatency(detail.responseTimeMs)}</strong>
              </div>
            </div>
            {detail.errorMessage && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-rose-800">
                {detail.errorMessage}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

export default MonitoringHistoryTable;
