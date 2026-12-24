import { RotateCcw } from 'lucide-react';
import { Button, SearchInput, Select } from '@/components/common';
import { TEAM_ROLES, TEAM_WORKSPACES } from '@/data/teamData';

export function TeamFilters({
  search,
  onSearchChange,
  roleFilter,
  onRoleChange,
  workspaceFilter,
  onWorkspaceChange,
  statusFilter,
  onStatusChange,
  onClear,
  hasActive,
}) {
  return (
    <div className="surface-card p-4 flex flex-col gap-2.5 lg:flex-row lg:items-center">
      <div className="flex-1">
        <SearchInput
          value={search}
          onChange={onSearchChange}
          placeholder="Search member name or email..."
          ariaLabel="Search team members"
        />
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:flex">
        <div className="lg:w-36">
          <Select
            aria-label="Filter by role"
            value={roleFilter}
            onChange={(e) => onRoleChange(e.target.value)}
            options={[
              { value: 'ALL', label: 'All Roles' },
              ...TEAM_ROLES.map((r) => ({ value: r, label: r })),
            ]}
          />
        </div>
        <div className="lg:w-44">
          <Select
            aria-label="Filter by workspace"
            value={workspaceFilter}
            onChange={(e) => onWorkspaceChange(e.target.value)}
            options={[
              { value: 'ALL', label: 'All Workspaces' },
              ...TEAM_WORKSPACES.map((w) => ({ value: w, label: w })),
            ]}
          />
        </div>
        <div className="lg:w-32">
          <Select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value)}
            options={[
              { value: 'ALL', label: 'All Status' },
              { value: 'Active', label: 'Active' },
              { value: 'Inactive', label: 'Inactive' },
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

export default TeamFilters;
