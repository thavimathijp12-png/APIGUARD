import { RotateCcw } from 'lucide-react';
import { Button, SearchInput, Select } from '@/components/common';
import { ENVIRONMENT_OPTIONS } from '@/data/registryEnvironments';

const METHOD_OPTIONS = [
  { value: 'ALL', label: 'All Methods' },
  { value: 'GET', label: 'GET' },
  { value: 'POST', label: 'POST' },
  { value: 'PUT', label: 'PUT' },
  { value: 'PATCH', label: 'PATCH' },
  { value: 'DELETE', label: 'DELETE' },
];

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'All Statuses' },
  { value: 'Excellent', label: 'Excellent' },
  { value: 'Good', label: 'Good' },
  { value: 'Degraded', label: 'Degraded' },
  { value: 'Critical', label: 'Critical' },
];

export function PerformanceFilters({
  search,
  onSearchChange,
  methodFilter,
  onMethodChange,
  envFilter,
  onEnvChange,
  statusFilter,
  onStatusChange,
  onClear,
  hasActive,
  resultCount,
  totalCount,
}) {
  return (
    <div className="surface-card p-4 space-y-3">
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
        <div className="flex-1">
          <SearchInput
            value={search}
            onChange={onSearchChange}
            placeholder="Search by API name or endpoint URL..."
            ariaLabel="Search endpoint performance"
          />
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:flex">
          <div className="lg:w-36">
            <Select
              aria-label="Filter by HTTP method"
              value={methodFilter}
              onChange={(e) => onMethodChange(e.target.value)}
              options={METHOD_OPTIONS}
            />
          </div>
          <div className="lg:w-40">
            <Select
              aria-label="Filter by environment"
              value={envFilter}
              onChange={(e) => onEnvChange(e.target.value)}
              options={[{ value: 'ALL', label: 'All Environments' }, ...ENVIRONMENT_OPTIONS]}
            />
          </div>
          <div className="lg:w-36">
            <Select
              aria-label="Filter by performance status"
              value={statusFilter}
              onChange={(e) => onStatusChange(e.target.value)}
              options={STATUS_OPTIONS}
            />
          </div>
        </div>
      </div>

      {hasActive && (
        <div className="flex items-center justify-between border-t border-silver-100 pt-2 text-xs">
          <span className="text-silver-700">
            Showing <strong className="text-navy-900">{resultCount}</strong> of {totalCount}
          </span>
          <Button variant="ghost" size="sm" leftIcon={RotateCcw} onClick={onClear}>
            Clear filters
          </Button>
        </div>
      )}
    </div>
  );
}

export default PerformanceFilters;
