import { useState } from 'react';
import { MailPlus, RefreshCw, Trash2 } from 'lucide-react';
import { Button, ConfirmDialog, Input, Select, StatusBadge } from '@/components/common';
import { TEAM_ROLES, TEAM_WORKSPACES } from '@/data/teamData';
import { formatRelativeTime } from '@/utils/formatters';

export function TeamInvitations({ invitations = [], onInvite, onResend, onCancel }) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Developer');
  const [workspace, setWorkspace] = useState(TEAM_WORKSPACES[0]);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(null);

  const handleInvite = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Enter a valid email address.');
      return;
    }
    onInvite({ email: trimmed, role, workspace });
    setEmail('');
    setError('');
  };

  return (
    <div className="space-y-5">
      <form onSubmit={handleInvite} className="surface-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-navy-900">Invite Team Member</h3>
            <p className="text-[11px] text-silver-600">
              Simulated invitations only — no actual emails are sent.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 items-end">
          <div className="sm:col-span-5">
            <Input
              label="Email Address"
              type="email"
              placeholder="colleague@example.internal"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError('');
              }}
              error={error}
            />
          </div>
          <div className="sm:col-span-2">
            <Select
              label="Role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              options={TEAM_ROLES.map((r) => ({ value: r, label: r }))}
            />
          </div>
          <div className="sm:col-span-3">
            <Select
              label="Workspace"
              value={workspace}
              onChange={(e) => setWorkspace(e.target.value)}
              options={TEAM_WORKSPACES.map((w) => ({ value: w, label: w }))}
            />
          </div>
          <div className="sm:col-span-2">
            <Button
              variant="primary"
              size="md"
              type="submit"
              leftIcon={MailPlus}
              className="w-full"
            >
              Invite
            </Button>
          </div>
        </div>
      </form>

      <div className="surface-card divide-y divide-silver-100 overflow-hidden">
        {invitations.length === 0 ? (
          <p className="py-10 text-center text-xs text-silver-600">
            No pending or accepted invitations.
          </p>
        ) : (
          invitations.map((inv) => (
            <div
              key={inv.id}
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-xs"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-semibold text-navy-900">{inv.email}</span>
                  <StatusBadge
                    status={inv.status === 'Accepted' ? 'healthy' : 'warning'}
                    label={inv.status}
                    size="xs"
                  />
                </div>
                <p className="mt-0.5 text-[11px] text-silver-600">
                  {inv.role} · {inv.workspace} · Sent {formatRelativeTime(inv.createdAt)} by{' '}
                  {inv.invitedBy}
                </p>
              </div>
              {inv.status === 'Pending' && (
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={RefreshCw}
                    onClick={() => onResend(inv)}
                  >
                    Resend
                  </Button>
                  <button
                    type="button"
                    onClick={() => setCancelling(inv)}
                    aria-label={`Cancel ${inv.email}`}
                    className="rounded-lg p-1.5 text-silver-500 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(cancelling)}
        onClose={() => setCancelling(null)}
        onConfirm={() => {
          if (cancelling) onCancel(cancelling.id);
          setCancelling(null);
        }}
        title="Cancel invitation?"
        description={cancelling ? `Cancel pending invitation for ${cancelling.email}?` : ''}
        confirmLabel="Cancel Invitation"
      />
    </div>
  );
}

export default TeamInvitations;
