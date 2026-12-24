import { Copy, Eye, Pencil, Trash2 } from 'lucide-react';
import { DataTable, Pagination } from '@/components/common';
import { ApiMethodBadge } from './ApiMethodBadge';
import { EnvironmentBadge } from './EnvironmentBadge';
import { ApiStatusBadge } from './ApiStatusBadge';
import { formatLatency, formatRelativeTime } from '@/utils/formatters';

export function ApiRegistryTable({
  apis,
  totalFiltered,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onSelectApi,
  onEditApi,
  onDeleteApi,
  onCopyUrl,
}) {
  const columns = [
    {
      key: 'name',
      header: 'API Name',
      sortable: true,
      render: (row) => (
        <div className="min-w-[190px] max-w-[260px]">
          <div className="flex items-center gap-2">
            <span className="truncate text-xs font-semibold text-navy-900">{row.name}</span>
          </div>
          {row.tags?.length > 0 && (
            <div className="mt-1 flex flex-wrap items-center gap-1">
              {row.tags.slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className="rounded bg-silver-100 px-1.5 py-0.5 text-[10px] font-medium text-silver-700"
                >
                  #{tag}
                </span>
              ))}
              {row.tags.length > 2 && (
                <span className="text-[10px] text-silver-500">+{row.tags.length - 2}</span>
              )}
            </div>
          )}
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
      key: 'url',
      header: 'Endpoint URL',
      sortable: true,
      render: (row) => (
        <div
          className="max-w-[250px] truncate font-mono text-[11px] text-silver-800"
          title={row.url}
        >
          {row.url}
        </div>
      ),
    },
    {
      key: 'project',
      header: 'Project',
      sortable: true,
      render: (row) => (
        <span className="text-xs font-medium text-navy-800 whitespace-nowrap">{row.project}</span>
      ),
    },
    {
      key: 'environment',
      header: 'Environment',
      sortable: true,
      render: (row) => <EnvironmentBadge environment={row.environment} size="xs" />,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (row) => <ApiStatusBadge status={row.status} size="xs" />,
    },
    {
      key: 'lastChecked',
      header: 'Last Checked',
      sortable: true,
      sortValue: (row) => (row.lastChecked ? new Date(row.lastChecked).getTime() : 0),
      render: (row) => (
        <span className="text-xs text-silver-700 whitespace-nowrap">
          {formatRelativeTime(row.lastChecked)}
        </span>
      ),
    },
    {
      key: 'avgResponseTimeMs',
      header: 'Response Time',
      sortable: true,
      align: 'right',
      render: (row) => (
        <span className="font-mono text-xs font-medium text-navy-900 tabular-nums whitespace-nowrap">
          {row.avgResponseTimeMs > 0 ? formatLatency(row.avgResponseTimeMs) : '—'}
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
            title="View details"
            aria-label={`View details for ${row.name}`}
            className="rounded-lg p-1.5 text-silver-600 transition-colors hover:bg-violet-50 hover:text-violet-700"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onCopyUrl(row)}
            title="Copy endpoint URL"
            aria-label={`Copy URL for ${row.name}`}
            className="rounded-lg p-1.5 text-silver-600 transition-colors hover:bg-silver-100 hover:text-navy-900"
          >
            <Copy className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onEditApi(row)}
            title="Edit API"
            aria-label={`Edit ${row.name}`}
            className="rounded-lg p-1.5 text-silver-600 transition-colors hover:bg-silver-100 hover:text-navy-900"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDeleteApi(row)}
            title="Delete API"
            aria-label={`Delete ${row.name}`}
            className="rounded-lg p-1.5 text-silver-600 transition-colors hover:bg-rose-50 hover:text-rose-600"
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
        data={apis}
        onRowClick={onSelectApi}
        emptyTitle="No API endpoints match your filters"
        emptyDescription="Try adjusting your search query, clearing active filters, or registering a new API endpoint."
      />

      <Pagination
        page={page}
        totalItems={totalFiltered}
        pageSize={pageSize}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        itemLabel="endpoints"
      />
    </div>
  );
}

export default ApiRegistryTable;
