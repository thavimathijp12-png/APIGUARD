import { RotateCcw } from 'lucide-react';
import { Button, SearchInput, Select } from '@/components/common';
import { ENVIRONMENT_OPTIONS } from '@/data/registryEnvironments';

const HEALTH_OPTIONS = [
  { value: 'ALL', label: 'All Health States' },
  { value: 'Healthy', label: 'Healthy' },
  { value: 'Degraded', label: 'Degraded' },
  { value: 'Down', label: 'Down' },
  { value: 'Paused', label: 'Paused' },
];

export function MonitoringFilters({
  search,
  onSearchChange,
  envFilter,
  onEnvChange,
  healthFilter,
  onHealthChange,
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
            placeholder="Search monitored APIs by name or URL..."
            ariaLabel="Search monitored APIs"
          />
        </div>
        <div className="grid grid-cols-2 gap-2.5 lg:flex">
          <div className="lg:w-44">
            <Select
              aria-label="Filter by environment"
              value={envFilter}
              onChange={(e) => onEnvChange(e.target.value)}
              options={[{ value: 'ALL', label: 'All Environments' }, ...ENVIRONMENT_OPTIONS]}
            />
          </div>
          <div className="lg:w-44">
            <Select
              aria-label="Filter by health status"
              value={healthFilter}
              onChange={(e) => onHealthChange(e.target.value)}
              options={HEALTH_OPTIONS}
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

export default MonitoringFilters;
