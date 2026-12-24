import { FolderKanban, Pencil, Play, Plus, Trash2 } from 'lucide-react';
import { Button, EmptyState } from '@/components/common';
import { EnvironmentBadge } from '@/components/registry';
import { TestResultBadge } from './TestResultBadge';
import { formatRelativeTime } from '@/utils/formatters';

export function TestSuiteList({
  suites,
  testCases,
  onCreateSuite,
  onEditSuite,
  onDeleteSuite,
  onRunSuite,
  isRunning,
}) {
  if (suites.length === 0) {
    return (
      <div className="surface-card">
        <EmptyState
          icon={FolderKanban}
          title="No test suites created yet"
          description="Group related test cases into suites for streamlined mock execution."
          action={
            <Button variant="primary" size="sm" leftIcon={Plus} onClick={onCreateSuite}>
              Create Test Suite
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
      {suites.map((suite) => {
        const linkedCases = suite.testCaseIds
          .map((id) => testCases.find((tc) => tc.id === id))
          .filter(Boolean);

        return (
          <div
            key={suite.id}
            className="surface-card flex flex-col justify-between p-5 transition-all hover:shadow-card-hover hover:border-silver-300"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] font-semibold text-silver-600">
                    {suite.id}
                  </span>
                  <EnvironmentBadge environment={suite.environment} size="xs" />
                </div>
                <TestResultBadge result={suite.lastResult} size="xs" />
              </div>

              <h3 className="mt-3 text-sm font-bold text-navy-900">{suite.name}</h3>
              <p className="mt-1 text-xs leading-relaxed text-silver-700">{suite.description}</p>

              <div className="mt-4 flex items-center justify-between border-y border-silver-100 py-2.5 text-[11px] text-silver-600">
                <span>
                  Project: <strong className="text-navy-900">{suite.project}</strong>
                </span>
                <span className="tabular-nums font-semibold text-navy-900">
                  {linkedCases.length} test cases
                </span>
              </div>

              {linkedCases.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {linkedCases.slice(0, 4).map((tc) => (
                    <span
                      key={tc.id}
                      className="rounded-md bg-silver-100 px-2 py-0.5 font-mono text-[10px] font-medium text-navy-800"
                    >
                      {tc.id}
                    </span>
                  ))}
                  {linkedCases.length > 4 && (
                    <span className="px-1 text-[10px] text-silver-500">
                      +{linkedCases.length - 4} more
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="mt-5 flex items-center justify-between gap-2 pt-3 border-t border-silver-100">
              <span className="text-[10px] text-silver-500">
                Last run: {suite.lastRunAt ? formatRelativeTime(suite.lastRunAt) : 'Never'}
              </span>
              <div className="flex items-center gap-1">
                <Button
                  variant="subtle"
                  size="sm"
                  leftIcon={Play}
                  disabled={isRunning || linkedCases.length === 0}
                  onClick={() => onRunSuite(suite)}
                >
                  Run
                </Button>
                <button
                  type="button"
                  onClick={() => onEditSuite(suite)}
                  aria-label={`Edit ${suite.name}`}
                  className="rounded-lg p-1.5 text-silver-600 hover:bg-silver-100 hover:text-navy-900"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteSuite(suite)}
                  aria-label={`Delete ${suite.name}`}
                  className="rounded-lg p-1.5 text-silver-600 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default TestSuiteList;
