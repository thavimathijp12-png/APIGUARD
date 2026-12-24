import { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Eye, Pencil, Power, Trash2 } from 'lucide-react';
import { Button, DataTable, StatusBadge } from '@/components/common';
import { formatRelativeTime } from '@/utils/formatters';

function getInitials(name) {
  return String(name || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function TeamMemberTable({ members = [], onView, onEdit, onToggleStatus, onRemove }) {
  const [page, setPage] = useState(1);
  const pageSize = 6;

  useEffect(() => setPage(1), [members.length]);

  const totalPages = Math.max(1, Math.ceil(members.length / pageSize));
  const paginated = useMemo(
    () => members.slice((page - 1) * pageSize, page * pageSize),
    [members, page]
  );

  const columns = [
    {
      key: 'name',
      header: 'Member',
      sortable: true,
      render: (r) => (
        <div className="flex items-center gap-2.5 min-w-[170px]">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full brand-gradient text-[11px] font-bold text-white">
            {getInitials(r.name)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-navy-900">{r.name}</p>
            <p className="truncate text-[10px] text-silver-500">{r.jobTitle}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'email',
      header: 'Email',
      sortable: true,
      render: (r) => <span className="font-mono text-[11px] text-silver-800">{r.email}</span>,
    },
    {
      key: 'role',
      header: 'Role',
      sortable: true,
      render: (r) => (
        <span className="rounded-full bg-violet-50 border border-violet-200 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700 whitespace-nowrap">
          {r.role}
        </span>
      ),
    },
    {
      key: 'workspace',
      header: 'Workspace',
      sortable: true,
      render: (r) => <span className="text-xs text-navy-800 whitespace-nowrap">{r.workspace}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (r) => (
        <StatusBadge
          status={r.status === 'Active' ? 'healthy' : 'staging'}
          label={r.status}
          size="xs"
        />
      ),
    },
    {
      key: 'joinedDate',
      header: 'Joined',
      sortable: true,
      sortValue: (r) => new Date(r.joinedDate).getTime(),
      render: (r) => (
        <span className="text-xs text-silver-600 whitespace-nowrap">
          {new Date(r.joinedDate).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })}
        </span>
      ),
    },
    {
      key: 'lastActive',
      header: 'Last Active',
      sortable: true,
      sortValue: (r) => new Date(r.lastActive).getTime(),
      render: (r) => (
        <span className="text-xs text-silver-600 whitespace-nowrap">
          {formatRelativeTime(r.lastActive)}
        </span>
      ),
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
            title="View details"
            aria-label={`View ${r.name}`}
            className="rounded-lg p-1.5 text-silver-600 hover:bg-violet-50 hover:text-violet-700"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onEdit(r)}
            title="Edit member"
            aria-label={`Edit ${r.name}`}
            className="rounded-lg p-1.5 text-silver-600 hover:bg-silver-100 hover:text-navy-900"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onToggleStatus(r)}
            title={r.status === 'Active' ? 'Deactivate' : 'Activate'}
            aria-label={`Toggle status for ${r.name}`}
            className="rounded-lg p-1.5 text-silver-600 hover:bg-amber-50 hover:text-amber-700"
          >
            <Power className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onRemove(r)}
            title="Remove member"
            aria-label={`Remove ${r.name}`}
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
        emptyTitle="No team members found"
        emptyDescription="Adjust filters or add a new team member."
      />
      {members.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-silver-100 bg-silver-50/60 px-5 py-3 text-xs">
          <span className="text-silver-700 tabular-nums">
            Page <strong className="text-navy-900">{page}</strong> of {totalPages} ·{' '}
            {members.length} members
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

export default TeamMemberTable;
