import { useState, useMemo, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import { Button, DataTable, SearchInput, Select } from '@/components/common';
import { EnvironmentBadge } from '@/components/registry';
import { TestResultBadge } from './TestResultBadge';
import { ENVIRONMENT_OPTIONS } from '@/data/registryEnvironments';
import { formatLatency, formatRelativeTime } from '@/utils/formatters';

export function TestExecutionHistory({ executions, onSelectExecution }) {
  const [search, setSearch] = useState('');
  const [resultFilter, setResultFilter] = useState('ALL');
  const [envFilter, setEnvFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return executions.filter((exe) => {
      if (resultFilter !== 'ALL' && exe.result !== resultFilter) return false;
      if (envFilter !== 'ALL' && exe.environment !== envFilter) return false;
      if (
        q &&
        !exe.testName.toLowerCase().includes(q) &&
        !exe.suiteName.toLowerCase().includes(q) &&
        !exe.id.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [executions, search, resultFilter, envFilter]);

  useEffect(() => setPage(1), [search, resultFilter, envFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const columns = [
    {
      key: 'id',
      header: 'Execution ID',
      sortable: true,
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-navy-700">{row.id}</span>
      ),
    },
    {
      key: 'testName',
      header: 'Test Name',
      sortable: true,
      render: (row) => (
        <div>
          <p className="text-xs font-semibold text-navy-900">{row.testName}</p>
          <span className="text-[10px] font-medium text-violet-700">MOCK EXECUTION</span>
        </div>
      ),
    },
    {
      key: 'suiteName',
      header: 'Suite Name',
      sortable: true,
      render: (row) => <span className="text-xs text-silver-700">{row.suiteName}</span>,
    },
    {
      key: 'environment',
      header: 'Environment',
      sortable: true,
      render: (row) => <EnvironmentBadge environment={row.environment} size="xs" />,
    },
    {
      key: 'startedAt',
      header: 'Execution Date',
      sortable: true,
      sortValue: (row) => new Date(row.startedAt).getTime(),
      render: (row) => (
        <span className="text-xs text-silver-600 whitespace-nowrap">
          {formatRelativeTime(row.startedAt)}
        </span>
      ),
    },
    {
      key: 'durationMs',
      header: 'Duration',
      sortable: true,
      align: 'right',
      render: (row) => (
        <span className="font-mono text-xs text-navy-900 tabular-nums">
          {formatLatency(row.durationMs)}
        </span>
      ),
    },
    {
      key: 'result',
      header: 'Result',
      sortable: true,
      render: (row) => <TestResultBadge result={row.result} size="xs" />,
    },
    {
      key: 'actions',
      header: 'Details',
      align: 'right',
      render: (row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelectExecution(row);
          }}
          aria-label={`Inspect ${row.id}`}
          className="rounded-lg p-1.5 text-silver-600 hover:bg-violet-50 hover:text-violet-700"
        >
          <Eye className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="surface-card p-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="flex-1">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search execution ID, test name, or suite..."
            ariaLabel="Search execution history"
          />
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:flex">
          <div className="sm:w-36">
            <Select
              aria-label="Filter by result"
              value={resultFilter}
              onChange={(e) => setResultFilter(e.target.value)}
              options={[
                { value: 'ALL', label: 'All Results' },
                { value: 'Passed', label: 'Passed' },
                { value: 'Failed', label: 'Failed' },
              ]}
            />
          </div>
          <div className="sm:w-40">
            <Select
              aria-label="Filter by environment"
              value={envFilter}
              onChange={(e) => setEnvFilter(e.target.value)}
              options={[{ value: 'ALL', label: 'All Environments' }, ...ENVIRONMENT_OPTIONS]}
            />
          </div>
        </div>
      </div>

      <div className="surface-card overflow-hidden">
        <DataTable
          columns={columns}
          data={paginated}
          onRowClick={onSelectExecution}
          emptyTitle="No execution history found"
          emptyDescription="Run a test case or suite to populate mock execution records."
        />
        {filtered.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-silver-100 bg-silver-50/60 px-5 py-3 text-xs">
            <span className="text-silver-700 tabular-nums">
              Page <strong className="text-navy-900">{page}</strong> of {totalPages} ·{' '}
              {filtered.length} records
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

export default TestExecutionHistory;
