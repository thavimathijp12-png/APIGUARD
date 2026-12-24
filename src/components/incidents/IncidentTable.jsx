import { useState, useEffect, useMemo } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Eye, MessageSquare, Pencil } from 'lucide-react';
import { Button, DataTable } from '@/components/common';
import { EnvironmentBadge } from '@/components/registry';
import { IncidentSeverityBadge } from './IncidentSeverityBadge';
import { IncidentStatusBadge } from './IncidentStatusBadge';
import { formatRelativeTime } from '@/utils/formatters';

export function IncidentTable({ incidents, onSelectIncident, onEditIncident, onResolveRequest }) {
  const [page, setPage] = useState(1);
  const pageSize = 6;

  useEffect(() => {
    setPage(1);
  }, [incidents.length]);

  const totalPages = Math.max(1, Math.ceil(incidents.length / pageSize));
  const paginated = useMemo(
    () => incidents.slice((page - 1) * pageSize, page * pageSize),
    [incidents, page]
  );

  const columns = [
    {
      key: 'id',
      header: 'Incident ID',
      sortable: true,
      render: (row) => <span className="font-mono text-xs font-bold text-navy-800">{row.id}</span>,
    },
    {
      key: 'title',
      header: 'Incident Title',
      sortable: true,
      render: (row) => (
        <div className="min-w-[200px] max-w-[280px]">
          <p className="truncate text-xs font-semibold text-navy-900">{row.title}</p>
          <div className="mt-1 flex items-center gap-2 text-[10px] text-silver-500">
            <EnvironmentBadge environment={row.environment} size="xs" dot={false} />
            {row.comments?.length > 0 && (
              <span className="inline-flex items-center gap-0.5">
                <MessageSquare className="h-3 w-3" /> {row.comments.length}
              </span>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'affectedApi',
      header: 'Affected API',
      sortable: true,
      render: (row) => (
        <span className="text-xs text-navy-800 whitespace-nowrap">{row.affectedApi}</span>
      ),
    },
    {
      key: 'severity',
      header: 'Severity',
      sortable: true,
      render: (row) => <IncidentSeverityBadge severity={row.severity} size="xs" />,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (row) => <IncidentStatusBadge status={row.status} size="xs" />,
    },
    {
      key: 'assigneeName',
      header: 'Assigned To',
      sortable: true,
      render: (row) => (
        <span className="text-xs text-silver-800 whitespace-nowrap">{row.assigneeName}</span>
      ),
    },
    {
      key: 'createdAt',
      header: 'Created',
      sortable: true,
      sortValue: (row) => new Date(row.createdAt).getTime(),
      render: (row) => (
        <span className="text-xs text-silver-600 whitespace-nowrap">
          {formatRelativeTime(row.createdAt)}
        </span>
      ),
    },
    {
      key: 'updatedAt',
      header: 'Last Updated',
      sortable: true,
      sortValue: (row) => new Date(row.updatedAt).getTime(),
      render: (row) => (
        <span className="text-xs text-silver-600 whitespace-nowrap">
          {formatRelativeTime(row.updatedAt)}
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
            onClick={() => onSelectIncident(row)}
            title="View details & comments"
            aria-label={`View ${row.id}`}
            className="rounded-lg p-1.5 text-silver-600 hover:bg-violet-50 hover:text-violet-700"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onEditIncident(row)}
            title="Edit incident"
            aria-label={`Edit ${row.id}`}
            className="rounded-lg p-1.5 text-silver-600 hover:bg-silver-100 hover:text-navy-900"
          >
            <Pencil className="h-4 w-4" />
          </button>
          {row.status !== 'Resolved' && (
            <button
              type="button"
              onClick={() => onResolveRequest(row)}
              title="Resolve incident"
              aria-label={`Resolve ${row.id}`}
              className="rounded-lg p-1.5 text-emerald-600 hover:bg-emerald-50"
            >
              <CheckCircle2 className="h-4 w-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="surface-card overflow-hidden">
      <DataTable
        columns={columns}
        data={paginated}
        onRowClick={onSelectIncident}
        emptyTitle="No incidents match your filters"
        emptyDescription="Try clearing active filters or report a new simulated incident."
      />
      {incidents.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-silver-100 bg-silver-50/60 px-5 py-3 text-xs">
          <span className="text-silver-700 tabular-nums">
            Page <strong className="text-navy-900">{page}</strong> of {totalPages} ·{' '}
            {incidents.length} incidents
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

export default IncidentTable;
