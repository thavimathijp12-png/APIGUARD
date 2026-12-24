import { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Eye, Pause, Play } from 'lucide-react';
import { Button, DataTable } from '@/components/common';
import { ApiMethodBadge, EnvironmentBadge } from '@/components/registry';
import { MonitoringStatusBadge } from './MonitoringStatusBadge';
import { formatLatency, formatRelativeTime } from '@/utils/formatters';

export function MonitoredApiTable({ apis, onSelectApi, onToggleMonitoring, onSimulateCheck }) {
  const [page, setPage] = useState(1);
  const pageSize = 7;

  useEffect(() => {
    setPage(1);
  }, [apis.length]);

  const totalPages = Math.max(1, Math.ceil(apis.length / pageSize));
  const paginated = useMemo(() => apis.slice((page - 1) * pageSize, page * pageSize), [apis, page]);

  const columns = [
    {
      key: 'name',
      header: 'API Name',
      sortable: true,
      render: (row) => (
        <div className="min-w-[180px] max-w-[240px]">
          <p className="truncate text-xs font-semibold text-navy-900">{row.name}</p>
          <p className="truncate text-[10px] text-silver-500">{row.project}</p>
        </div>
      ),
    },
    {
      key: 'url',
      header: 'Endpoint URL',
      sortable: true,
      render: (row) => (
        <div
          className="max-w-[220px] truncate font-mono text-[11px] text-silver-800"
          title={row.url}
        >
          {row.url}
        </div>
      ),
    },
    {
      key: 'method',
      header: 'Method',
      sortable: true,
      render: (row) => <ApiMethodBadge method={row.method} size="xs" />,
    },
    {
      key: 'environment',
      header: 'Environment',
      sortable: true,
      render: (row) => <EnvironmentBadge environment={row.environment} size="xs" />,
    },
    {
      key: 'healthStatus',
      header: 'Health Status',
      sortable: true,
      render: (row) => <MonitoringStatusBadge status={row.healthStatus} size="xs" />,
    },
    {
      key: 'uptimePercent',
      header: 'Uptime',
      sortable: true,
      align: 'right',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-navy-900 tabular-nums">
          {row.uptimePercent.toFixed(2)}%
        </span>
      ),
    },
    {
      key: 'avgResponseTimeMs',
      header: 'Response Time',
      sortable: true,
      align: 'right',
      render: (row) => (
        <span className="font-mono text-xs text-silver-800 tabular-nums">
          {row.avgResponseTimeMs > 0 ? formatLatency(row.avgResponseTimeMs) : '—'}
        </span>
      ),
    },
    {
      key: 'lastChecked',
      header: 'Last Checked',
      sortable: true,
      sortValue: (row) => (row.lastChecked ? new Date(row.lastChecked).getTime() : 0),
      render: (row) => (
        <span className="text-xs text-silver-600 whitespace-nowrap">
          {row.lastChecked ? formatRelativeTime(row.lastChecked) : 'Never'}
        </span>
      ),
    },
    {
      key: 'checkInterval',
      header: 'Schedule',
      sortable: true,
      render: (row) => (
        <span className="rounded bg-violet-50 px-2 py-0.5 text-[11px] font-medium text-violet-700 whitespace-nowrap">
          Every {row.checkInterval}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div
          className="inline-flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => onSelectApi(row)}
            title="View monitoring details"
            aria-label={`View details for ${row.name}`}
            className="rounded-lg p-1.5 text-silver-600 hover:bg-violet-50 hover:text-violet-700"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onToggleMonitoring(row)}
            title={row.monitoringEnabled ? 'Pause monitoring' : 'Resume monitoring'}
            aria-label={row.monitoringEnabled ? `Pause ${row.name}` : `Resume ${row.name}`}
            className="rounded-lg p-1.5 text-silver-600 hover:bg-silver-100 hover:text-navy-900"
          >
            {row.monitoringEnabled ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4 text-emerald-600" />
            )}
          </button>
          <Button
            variant="ghost"
            size="sm"
            disabled={!row.monitoringEnabled}
            onClick={() => onSimulateCheck(row)}
            className="text-[11px] px-2"
          >
            Probe
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="surface-card overflow-hidden">
      <DataTable
        columns={columns}
        data={paginated}
        onRowClick={onSelectApi}
        emptyTitle="No monitored APIs found"
        emptyDescription="Adjust filters or create a monitoring configuration to begin tracking."
      />
      {apis.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-silver-100 bg-silver-50/60 px-5 py-3 text-xs">
          <span className="text-silver-700 tabular-nums">
            Page <strong className="text-navy-900">{page}</strong> of {totalPages} · {apis.length}{' '}
            endpoints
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
  );
}

export default MonitoredApiTable;
