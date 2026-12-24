import { Button, Modal, Select, StatusBadge } from '@/components/common';
import { TEAM_ROLES } from '@/data/teamData';
import { formatRelativeTime } from '@/utils/formatters';

export function TeamMemberDetails({ member, isOpen, onClose, onChangeRole, onToggleStatus }) {
  if (!member) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      title={member.name}
      description={`${member.id} · ${member.jobTitle}`}
      footer={
        <div className="flex w-full justify-between">
          <Button variant="secondary" size="sm" onClick={() => onToggleStatus(member)}>
            {member.status === 'Active' ? 'Deactivate' : 'Activate'}
          </Button>
          <Button variant="primary" size="sm" onClick={onClose}>
            Done
          </Button>
        </div>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-silver-600">Account Status</span>
          <StatusBadge
            status={member.status === 'Active' ? 'healthy' : 'staging'}
            label={member.status}
            size="xs"
          />
        </div>
        <div className="rounded-xl border border-silver-200 bg-silver-50/70 p-3.5 space-y-2">
          <div className="flex justify-between gap-2">
            <span className="text-silver-600">Email</span>
            <span className="font-mono text-navy-900">{member.email}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-silver-600">Workspace</span>
            <span className="font-semibold text-navy-900">{member.workspace}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-silver-600">Last Active</span>
            <span className="text-navy-900">{formatRelativeTime(member.lastActive)}</span>
          </div>
        </div>
        <Select
          label="Change Role (Simulated)"
          value={member.role}
          onChange={(e) => onChangeRole(member.id, e.target.value)}
          options={TEAM_ROLES.map((r) => ({ value: r, label: r }))}
        />
      </div>
    </Modal>
  );
}

export default TeamMemberDetails;
