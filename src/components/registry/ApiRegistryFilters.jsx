import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { Button, SearchInput, Select } from '@/components/common';
import { ENVIRONMENT_OPTIONS } from '@/data/registryEnvironments';
import { PROJECT_OPTIONS } from '@/data/registryProjects';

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
  { value: 'Healthy', label: 'Healthy' },
  { value: 'Degraded', label: 'Degraded' },
  { value: 'Failed', label: 'Failed' },
  { value: 'Inactive', label: 'Inactive' },
];

export function ApiRegistryFilters({
  searchQuery,
  onSearchChange,
  methodFilter,
  onMethodChange,
  projectFilter,
  onProjectChange,
  environmentFilter,
  onEnvironmentChange,
  statusFilter,
  onStatusChange,
  onClearFilters,
  hasActiveFilters,
  resultCount,
  totalCount,
}) {
  return (
    <div className="surface-card p-4 space-y-3.5">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
        {/* Search by Name or URL */}
        <div className="flex-1 min-w-[220px]">
          <SearchInput
            value={searchQuery}
            onChange={onSearchChange}
            placeholder="Search by API name, endpoint URL, or tag..."
            ariaLabel="Search API registry"
          />
        </div>

        {/* Filter Controls */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 xl:flex xl:items-center">
          <div className="xl:w-36">
            <Select
              aria-label="Filter by HTTP method"
              value={methodFilter}
              onChange={(e) => onMethodChange(e.target.value)}
              options={METHOD_OPTIONS}
            />
          </div>
          <div className="xl:w-44">
            <Select
              aria-label="Filter by project"
              value={projectFilter}
              onChange={(e) => onProjectChange(e.target.value)}
              options={[{ value: 'ALL', label: 'All Projects' }, ...PROJECT_OPTIONS]}
            />
          </div>
          <div className="xl:w-40">
            <Select
              aria-label="Filter by environment"
              value={environmentFilter}
              onChange={(e) => onEnvironmentChange(e.target.value)}
              options={[{ value: 'ALL', label: 'All Environments' }, ...ENVIRONMENT_OPTIONS]}
            />
          </div>
          <div className="xl:w-36">
            <Select
              aria-label="Filter by API status"
              value={statusFilter}
              onChange={(e) => onStatusChange(e.target.value)}
              options={STATUS_OPTIONS}
            />
          </div>
        </div>
      </div>

      {/* Filter Footer / Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-silver-100 pt-2.5 text-xs">
        <div className="flex items-center gap-2 text-silver-700">
          <SlidersHorizontal className="h-3.5 w-3.5 text-silver-500" aria-hidden="true" />
          <span>
            Showing{' '}
            <strong className="font-semibold text-navy-900 tabular-nums">{resultCount}</strong> of{' '}
            <strong className="font-semibold text-navy-900 tabular-nums">{totalCount}</strong>{' '}
            registered APIs
          </span>
        </div>

        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            leftIcon={RotateCcw}
            onClick={onClearFilters}
            className="text-violet-700 hover:bg-violet-50 hover:text-violet-800"
          >
            Clear all filters
          </Button>
        )}
      </div>
    </div>
  );
}

export default ApiRegistryFilters;
