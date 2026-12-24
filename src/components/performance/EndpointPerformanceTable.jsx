import { useState, useEffect, useMemo } from 'react';
import { DataTable, Pagination } from '@/components/common';
import { ApiMethodBadge, EnvironmentBadge } from '@/components/registry';
import { PerformanceStatusBadge } from './PerformanceStatusBadge';
import { formatLatency, formatNumber } from '@/utils/formatters';

export function EndpointPerformanceTable({ endpoints = [] }) {
  const [page, setPage] = useState(1);
  const pageSize = 7;

  useEffect(() => {
    setPage(1);
  }, [endpoints.length]);

  const paginated = useMemo(
    () => endpoints.slice((page - 1) * pageSize, page * pageSize),
    [endpoints, page]
  );

  const columns = [
    {
      key: 'name',
      header: 'API Name',
      sortable: true,
      render: (r) => (
        <span className="text-xs font-semibold text-navy-900 whitespace-nowrap">{r.name}</span>
      ),
    },
    {
      key: 'endpoint',
      header: 'Endpoint',
      sortable: true,
      render: (r) => (
        <span
          className="block max-w-[210px] truncate font-mono text-[11px] text-silver-700"
          title={r.endpoint}
        >
          {r.endpoint}
        </span>
      ),
    },
    {
      key: 'method',
      header: 'Method',
      sortable: true,
      render: (r) => <ApiMethodBadge method={r.method} size="xs" />,
    },
    {
      key: 'environment',
      header: 'Env',
      sortable: true,
      render: (r) => <EnvironmentBadge environment={r.environment} size="xs" />,
    },
    {
      key: 'avgLatencyMs',
      header: 'Avg',
      sortable: true,
      align: 'right',
      render: (r) => (
        <span className="font-mono text-xs tabular-nums">{formatLatency(r.avgLatencyMs)}</span>
      ),
    },
    {
      key: 'p95Ms',
      header: 'P95',
      sortable: true,
      align: 'right',
      render: (r) => (
        <span className="font-mono text-xs font-medium text-violet-700 tabular-nums">
          {formatLatency(r.p95Ms)}
        </span>
      ),
    },
    {
      key: 'p99Ms',
      header: 'P99',
      sortable: true,
      align: 'right',
      render: (r) => (
        <span className="font-mono text-xs text-silver-800 tabular-nums">
          {formatLatency(r.p99Ms)}
        </span>
      ),
    },
    {
      key: 'baseRequests',
      header: 'Requests',
      sortable: true,
      align: 'right',
      render: (r) => (
        <span className="font-mono text-xs tabular-nums">{formatNumber(r.baseRequests)}</span>
      ),
    },
    {
      key: 'successRate',
      header: 'Success',
      sortable: true,
      align: 'right',
      render: (r) => (
        <span className="font-mono text-xs text-emerald-700 font-semibold tabular-nums">
          {r.successRate.toFixed(2)}%
        </span>
      ),
    },
    {
      key: 'errorRate',
      header: 'Error',
      sortable: true,
      align: 'right',
      render: (r) => (
        <span className="font-mono text-xs text-rose-600 font-semibold tabular-nums">
          {r.errorRate.toFixed(2)}%
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (r) => <PerformanceStatusBadge status={r.status} size="xs" />,
    },
  ];

  return (
    <div className="surface-card overflow-hidden">
      <DataTable
        columns={columns}
        data={paginated}
        emptyTitle="No matching endpoints"
        emptyDescription="Adjust your filters to inspect endpoint performance metrics."
      />
      <Pagination
        page={page}
        totalItems={endpoints.length}
        pageSize={pageSize}
        onPageChange={setPage}
        itemLabel="endpoints"
      />
    </div>
  );
}

export default EndpointPerformanceTable;
