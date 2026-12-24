import { useState, useMemo, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Eye, Pencil, Play, RotateCcw, Trash2 } from 'lucide-react';
import { Button, DataTable, SearchInput, Select, StatusBadge } from '@/components/common';
import { ApiMethodBadge } from '@/components/registry';
import { TestResultBadge } from './TestResultBadge';
import { TEST_PRIORITIES, TEST_TYPES } from '@/data/testingData';
import { formatRelativeTime } from '@/utils/formatters';

export function TestCaseTable({
  testCases,
  onRunTest,
  onViewDetails,
  onEdit,
  onDelete,
  runningTestId,
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return testCases.filter((tc) => {
      if (statusFilter !== 'ALL' && tc.result !== statusFilter) return false;
      if (priorityFilter !== 'ALL' && tc.priority !== priorityFilter) return false;
      if (typeFilter !== 'ALL' && tc.testType !== typeFilter) return false;
      if (
        q &&
        !tc.name.toLowerCase().includes(q) &&
        !tc.id.toLowerCase().includes(q) &&
        !tc.apiName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [testCases, search, statusFilter, priorityFilter, typeFilter]);

  useEffect(() => setPage(1), [search, statusFilter, priorityFilter, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const hasFilters =
    Boolean(search.trim()) ||
    statusFilter !== 'ALL' ||
    priorityFilter !== 'ALL' ||
    typeFilter !== 'ALL';

  const columns = [
    {
      key: 'id',
      header: 'Test Case ID',
      sortable: true,
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-navy-700">{row.id}</span>
      ),
    },
    {
      key: 'name',
      header: 'Test Name',
      sortable: true,
      render: (row) => (
        <div className="min-w-[180px] max-w-[260px]">
          <p className="truncate text-xs font-semibold text-navy-900">{row.name}</p>
          {!row.enabled && (
            <span className="text-[10px] font-medium text-silver-500">Disabled</span>
          )}
        </div>
      ),
    },
    {
      key: 'apiName',
      header: 'Associated API',
      sortable: true,
      render: (row) => (
        <span className="text-xs text-navy-800 whitespace-nowrap">{row.apiName}</span>
      ),
    },
    {
      key: 'method',
      header: 'Method',
      sortable: true,
      render: (row) => <ApiMethodBadge method={row.method} size="xs" />,
    },
    {
      key: 'testType',
      header: 'Test Type',
      sortable: true,
      render: (row) => (
        <span className="text-xs text-silver-700 whitespace-nowrap">{row.testType}</span>
      ),
    },
    {
      key: 'priority',
      header: 'Priority',
      sortable: true,
      render: (row) => <StatusBadge status={row.priority} dot={false} size="xs" />,
    },
    {
      key: 'lastExecution',
      header: 'Last Execution',
      sortable: true,
      sortValue: (row) => (row.lastExecution ? new Date(row.lastExecution).getTime() : 0),
      render: (row) => (
        <span className="text-xs text-silver-600 whitespace-nowrap">
          {row.lastExecution ? formatRelativeTime(row.lastExecution) : 'Never'}
        </span>
      ),
    },
    {
      key: 'result',
      header: 'Result',
      sortable: true,
      render: (row) => (
        <TestResultBadge result={runningTestId === row.id ? 'Running' : row.result} size="xs" />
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
            disabled={runningTestId === row.id}
            onClick={() => onRunTest(row)}
            title="Run test (Mock)"
            aria-label={`Run ${row.name}`}
            className="rounded-lg p-1.5 text-violet-600 transition-colors hover:bg-violet-50 disabled:opacity-40"
          >
            <Play className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onViewDetails(row)}
            title="View test details"
            aria-label={`View ${row.name}`}
            className="rounded-lg p-1.5 text-silver-600 transition-colors hover:bg-silver-100 hover:text-navy-900"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onEdit(row)}
            title="Edit test case"
            aria-label={`Edit ${row.name}`}
            className="rounded-lg p-1.5 text-silver-600 transition-colors hover:bg-silver-100 hover:text-navy-900"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(row)}
            title="Delete test case"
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
    <div className="space-y-4">
      {/* Filter Bar */}
      <div className="surface-card p-4 space-y-3">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <div className="flex-1">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search by test ID, name, or API..."
              ariaLabel="Search test cases"
            />
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:flex">
            <div className="lg:w-36">
              <Select
                aria-label="Filter by result"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                options={[
                  { value: 'ALL', label: 'All Results' },
                  { value: 'Passed', label: 'Passed' },
                  { value: 'Failed', label: 'Failed' },
                  { value: 'Pending', label: 'Pending' },
                ]}
              />
            </div>
            <div className="lg:w-36">
              <Select
                aria-label="Filter by priority"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                options={[
                  { value: 'ALL', label: 'All Priorities' },
                  ...TEST_PRIORITIES.map((p) => ({ value: p, label: p })),
                ]}
              />
            </div>
            <div className="lg:w-48">
              <Select
                aria-label="Filter by test type"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                options={[
                  { value: 'ALL', label: 'All Test Types' },
                  ...TEST_TYPES.map((t) => ({ value: t, label: t })),
                ]}
              />
            </div>
          </div>
        </div>

        {hasFilters && (
          <div className="flex items-center justify-between border-t border-silver-100 pt-2 text-xs">
            <span className="text-silver-700">
              Showing <strong className="text-navy-900">{filtered.length}</strong> of{' '}
              {testCases.length}
            </span>
            <Button
              variant="ghost"
              size="sm"
              leftIcon={RotateCcw}
              onClick={() => {
                setSearch('');
                setStatusFilter('ALL');
                setPriorityFilter('ALL');
                setTypeFilter('ALL');
              }}
            >
              Clear filters
            </Button>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="surface-card overflow-hidden">
        <DataTable
          columns={columns}
          data={paginated}
          onRowClick={onViewDetails}
          emptyTitle="No test cases found"
          emptyDescription="Adjust your filters or create a new test case to begin validation."
        />

        {filtered.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-silver-100 bg-silver-50/60 px-5 py-3 text-xs">
            <span className="text-silver-700 tabular-nums">
              Page <strong className="text-navy-900">{page}</strong> of {totalPages} ·{' '}
              {filtered.length} total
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
    </div>
  );
}

export default TestCaseTable;
