import { useState, useEffect, useMemo } from 'react';
import { Download, Eye, Trash2 } from 'lucide-react';
import { DataTable, Pagination, StatusBadge } from '@/components/common';
import { ReportFormatBadge } from './ReportFormatBadge';
import { formatRelativeTime } from '@/utils/formatters';

export function ReportHistoryTable({ reports = [], onView, onDownload, onDelete }) {
  const [page, setPage] = useState(1);
  const pageSize = 6;

  useEffect(() => {
    setPage(1);
  }, [reports.length]);

  const paginated = useMemo(
    () => reports.slice((page - 1) * pageSize, page * pageSize),
    [reports, page]
  );

  const columns = [
    {
      key: 'id',
      header: 'Report ID',
      sortable: true,
      render: (r) => <span className="font-mono text-xs font-bold text-navy-800">{r.id}</span>,
    },
    {
      key: 'name',
      header: 'Report Name',
      sortable: true,
      render: (r) => <span className="text-xs font-semibold text-navy-900">{r.name}</span>,
    },
    {
      key: 'type',
      header: 'Report Type',
      sortable: true,
      render: (r) => <span className="text-xs text-silver-700 whitespace-nowrap">{r.type}</span>,
    },
    {
      key: 'createdBy',
      header: 'Created By',
      sortable: true,
      render: (r) => <span className="text-xs text-navy-800 whitespace-nowrap">{r.createdBy}</span>,
    },
    {
      key: 'generatedAt',
      header: 'Generated Date',
      sortable: true,
      sortValue: (r) => new Date(r.generatedAt).getTime(),
      render: (r) => (
        <span className="text-xs text-silver-600 whitespace-nowrap">
          {formatRelativeTime(r.generatedAt)}
        </span>
      ),
    },
    {
      key: 'dateRange',
      header: 'Date Range',
      render: (r) => (
        <span className="font-mono text-xs uppercase text-silver-700">{r.dateRange}</span>
      ),
    },
    {
      key: 'format',
      header: 'Format',
      sortable: true,
      render: (r) => <ReportFormatBadge format={r.format} size="xs" />,
    },
    {
      key: 'status',
      header: 'Status',
      render: () => <StatusBadge status="healthy" label="Completed" size="xs" />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="inline-flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => onView(r)}
            title="View report preview"
            aria-label={`View ${r.id}`}
            className="rounded-lg p-1.5 text-silver-600 hover:bg-violet-50 hover:text-violet-700"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDownload(r)}
            title="Download report"
            aria-label={`Download ${r.id}`}
            className="rounded-lg p-1.5 text-silver-600 hover:bg-silver-100 hover:text-navy-900"
          >
            <Download className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(r)}
            title="Delete report"
            aria-label={`Delete ${r.id}`}
            className="rounded-lg p-1.5 text-silver-600 hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="surface-card overflow-hidden">
      <DataTable
        columns={columns}
        data={paginated}
        onRowClick={onView}
        emptyTitle="No reports found"
        emptyDescription="Generate a report from Templates or the Custom Builder to populate history."
      />
      <Pagination
        page={page}
        totalItems={reports.length}
        pageSize={pageSize}
        onPageChange={setPage}
        itemLabel="reports"
      />
    </div>
  );
}

export default ReportHistoryTable;
