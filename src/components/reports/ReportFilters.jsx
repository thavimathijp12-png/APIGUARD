import { RotateCcw } from 'lucide-react';
import { Button, SearchInput, Select } from '@/components/common';
import { REPORT_FORMATS, REPORT_TEMPLATES } from '@/data/reportData';

export function ReportFilters({
  search,
  onSearchChange,
  formatFilter,
  onFormatChange,
  typeFilter,
  onTypeChange,
  onClear,
  hasActive,
}) {
  return (
    <div className="surface-card p-4 flex flex-col gap-2.5 lg:flex-row lg:items-center">
      <div className="flex-1">
        <SearchInput
          value={search}
          onChange={onSearchChange}
          placeholder="Search report ID, name, or type..."
          ariaLabel="Search report history"
        />
      </div>
      <div className="grid grid-cols-2 gap-2.5 lg:flex">
        <div className="lg:w-48">
          <Select
            aria-label="Filter by report type"
            value={typeFilter}
            onChange={(e) => onTypeChange(e.target.value)}
            options={[
              { value: 'ALL', label: 'All Types' },
              ...REPORT_TEMPLATES.map((t) => ({ value: t.name, label: t.name })),
            ]}
          />
        </div>
        <div className="lg:w-36">
          <Select
            aria-label="Filter by format"
            value={formatFilter}
            onChange={(e) => onFormatChange(e.target.value)}
            options={[
              { value: 'ALL', label: 'All Formats' },
              ...REPORT_FORMATS.map((f) => ({ value: f, label: f })),
            ]}
          />
        </div>
      </div>
      {hasActive && (
        <Button variant="ghost" size="sm" leftIcon={RotateCcw} onClick={onClear}>
          Clear
        </Button>
      )}
    </div>
  );
}

export default ReportFilters;
