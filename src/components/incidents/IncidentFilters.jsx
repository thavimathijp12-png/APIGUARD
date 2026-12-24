import { RotateCcw } from 'lucide-react';
import { Button, SearchInput, Select } from '@/components/common';
import { INCIDENT_SEVERITIES, INCIDENT_STATUSES } from '@/data/incidentData';
import { ENVIRONMENT_OPTIONS } from '@/data/registryEnvironments';

export function IncidentFilters({
  search,
  onSearchChange,
  severityFilter,
  onSeverityChange,
  statusFilter,
  onStatusChange,
  envFilter,
  onEnvChange,
  dateRange,
  onDateRangeChange,
  onClear,
  hasActive,
  resultCount,
  totalCount,
}) {
  return (
    <div className="surface-card p-4 space-y-3">
      <div className="flex flex-col gap-2.5 xl:flex-row xl:items-center">
        <div className="flex-1 min-w-[200px]">
          <SearchInput
            value={search}
            onChange={onSearchChange}
            placeholder="Search by incident ID, title, or API..."
            ariaLabel="Search incidents"
          />
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 xl:flex">
          <div className="xl:w-36">
            <Select
              aria-label="Filter by severity"
              value={severityFilter}
              onChange={(e) => onSeverityChange(e.target.value)}
              options={[
                { value: 'ALL', label: 'All Severities' },
                ...INCIDENT_SEVERITIES.map((s) => ({ value: s, label: s })),
              ]}
            />
          </div>
          <div className="xl:w-36">
            <Select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => onStatusChange(e.target.value)}
              options={[
                { value: 'ALL', label: 'All Statuses' },
                ...INCIDENT_STATUSES.map((s) => ({ value: s, label: s })),
              ]}
            />
          </div>
          <div className="xl:w-40">
            <Select
              aria-label="Filter by environment"
              value={envFilter}
              onChange={(e) => onEnvChange(e.target.value)}
              options={[{ value: 'ALL', label: 'All Environments' }, ...ENVIRONMENT_OPTIONS]}
            />
          </div>
          <div className="xl:w-32">
            <Select
              aria-label="Filter by date range"
              value={dateRange}
              onChange={(e) => onDateRangeChange(e.target.value)}
              options={[
                { value: 'ALL', label: 'All Dates' },
                { value: '24h', label: 'Last 24h' },
                { value: '7d', label: 'Last 7d' },
              ]}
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

export default IncidentFilters;
