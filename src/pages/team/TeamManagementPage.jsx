import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  CheckCircle2,
  LayoutGrid,
  MailPlus,
  Plus,
  Shield,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  Button,
  ConfirmDialog,
  ErrorState,
  KpiCardSkeleton,
  TableSkeleton,
} from '@/components/common';
import {
  RolePermissionMatrix,
  TeamActivity,
  TeamFilters,
  TeamInvitations,
  TeamKpiCards,
  TeamMemberDetails,
  TeamMemberForm,
  TeamMemberTable,
  TeamOverview,
} from '@/components/team';
import { teamService } from '@/services';
import { cn } from '@/utils/cn';
import { useQueryTab } from '@/hooks/useQueryTab';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'members', label: 'Members', icon: Users },
  { id: 'invitations', label: 'Invitations', icon: MailPlus },
  { id: 'permissions', label: 'Permissions', icon: Shield },
  { id: 'activity', label: 'Activity', icon: Activity },
];

const VALID_TAB_IDS = TABS.map((t) => t.id);

export function TeamManagementPage() {
  const [activeTab, setActiveTab] = useQueryTab('overview', VALID_TAB_IDS);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const [members, setMembers] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [permissions, setPermissions] = useState({});
  const [activity, setActivity] = useState([]);

  // Filters
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [workspaceFilter, setWorkspaceFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modals
  const [formOpen, setFormOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [viewingId, setViewingId] = useState(null);
  const [removingMember, setRemovingMember] = useState(null);

  const [toast, setToast] = useState('');
  const showToast = useCallback((msg) => {
    setToast(msg);
    window.setTimeout(() => setToast((c) => (c === msg ? '' : c)), 3200);
  }, []);

  const refreshAll = useCallback(async () => {
    setErrorMessage('');
    try {
      const [mbrs, invs, perms, acts] = await Promise.all([
        teamService.getTeamMembers(),
        teamService.getInvitations(),
        teamService.getRolePermissions(),
        teamService.getTeamActivity(),
      ]);
      setMembers(mbrs);
      setInvitations(invs);
      setPermissions(perms);
      setActivity(acts);
    } catch (err) {
      setErrorMessage(err?.message || 'Failed to load team data.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const viewingMember = useMemo(
    () => members.find((m) => m.id === viewingId) || null,
    [members, viewingId]
  );

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      if (roleFilter !== 'ALL' && m.role !== roleFilter) return false;
      if (workspaceFilter !== 'ALL' && m.workspace !== workspaceFilter) return false;
      if (statusFilter !== 'ALL' && m.status !== statusFilter) return false;
      if (q && !m.name.toLowerCase().includes(q) && !m.email.toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [members, search, roleFilter, workspaceFilter, statusFilter]);

  const hasFilters =
    Boolean(search.trim()) ||
    roleFilter !== 'ALL' ||
    workspaceFilter !== 'ALL' ||
    statusFilter !== 'ALL';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="space-y-5"
    >
      {toast && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900 shadow-sm"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" /> {toast}
          </span>
          <button
            type="button"
            onClick={() => setToast('')}
            className="font-semibold text-emerald-700 hover:text-emerald-900"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">
              Team Management
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-700">
              <Sparkles className="h-3 w-3" /> SIMULATED DATA
            </span>
          </div>
          <p className="mt-1 text-sm text-silver-700">
            Manage workspace members, simulated invitations, RBAC role permissions, and team
            activity.
          </p>
        </div>
        <Button
          variant="primary"
          size="md"
          leftIcon={Plus}
          onClick={() => {
            setEditingMember(null);
            setFormOpen(true);
          }}
        >
          Add Member
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <KpiCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <TeamKpiCards members={members} invitations={invitations} />
      )}

      <div
        role="tablist"
        aria-label="Team Management tabs"
        className="flex flex-wrap items-center gap-1.5 border-b border-silver-200"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'relative inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap',
                active ? 'text-violet-700' : 'text-silver-700 hover:text-navy-900'
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {tab.label}
              {active && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-t-full bg-violet-600" />
              )}
            </button>
          );
        })}
      </div>

      {errorMessage ? (
        <ErrorState
          title="Unable to load team management"
          description={errorMessage}
          onRetry={refreshAll}
        />
      ) : isLoading ? (
        <div className="surface-card">
          <TableSkeleton rows={5} />
        </div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <TeamOverview members={members} activity={activity} onNavigateTab={setActiveTab} />
          )}
          {activeTab === 'members' && (
            <div className="space-y-4">
              <TeamFilters
                search={search}
                onSearchChange={setSearch}
                roleFilter={roleFilter}
                onRoleChange={setRoleFilter}
                workspaceFilter={workspaceFilter}
                onWorkspaceChange={setWorkspaceFilter}
                statusFilter={statusFilter}
                onStatusChange={setStatusFilter}
                onClear={() => {
                  setSearch('');
                  setRoleFilter('ALL');
                  setWorkspaceFilter('ALL');
                  setStatusFilter('ALL');
                }}
                hasActive={hasFilters}
              />
              <TeamMemberTable
                members={filteredMembers}
                onView={(m) => setViewingId(m.id)}
                onEdit={(m) => {
                  setEditingMember(m);
                  setFormOpen(true);
                }}
                onToggleStatus={async (m) => {
                  const next = m.status === 'Active' ? 'Inactive' : 'Active';
                  await teamService.updateMemberStatus(m.id, next);
                  await refreshAll();
                  showToast(`${m.name} marked ${next}.`);
                }}
                onRemove={setRemovingMember}
              />
            </div>
          )}
          {activeTab === 'invitations' && (
            <TeamInvitations
              invitations={invitations}
              onInvite={async (data) => {
                await teamService.createInvitation(data);
                await refreshAll();
                showToast(`Created simulated invitation for ${data.email}.`);
              }}
              onResend={async (inv) => {
                await teamService.resendInvitation(inv.id);
                await refreshAll();
                showToast(`Resent simulated invitation to ${inv.email}.`);
              }}
              onCancel={async (id) => {
                await teamService.cancelInvitation(id);
                await refreshAll();
                showToast('Invitation cancelled.');
              }}
            />
          )}
          {activeTab === 'permissions' && (
            <RolePermissionMatrix
              permissions={permissions}
              onSaveRole={async (role, nextPerms) => {
                await teamService.updateRolePermissions(role, nextPerms);
                await refreshAll();
                showToast(`Updated simulated permissions for ${role}.`);
              }}
            />
          )}
          {activeTab === 'activity' && <TeamActivity items={activity} />}
        </>
      )}

      <TeamMemberForm
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingMember(null);
        }}
        initialData={editingMember}
        onSave={async (values) => {
          if (editingMember) {
            await teamService.updateMember(editingMember.id, values);
            showToast(`Updated member "${values.name}".`);
          } else {
            await teamService.createMember(values);
            showToast(`Added member "${values.name}".`);
          }
          setFormOpen(false);
          setEditingMember(null);
          await refreshAll();
        }}
      />

      <TeamMemberDetails
        member={viewingMember}
        isOpen={Boolean(viewingMember)}
        onClose={() => setViewingId(null)}
        onChangeRole={async (id, role) => {
          await teamService.updateMemberRole(id, role);
          await refreshAll();
          showToast(`Updated role to ${role}.`);
        }}
        onToggleStatus={async (m) => {
          const next = m.status === 'Active' ? 'Inactive' : 'Active';
          await teamService.updateMemberStatus(m.id, next);
          await refreshAll();
          showToast(`${m.name} marked ${next}.`);
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(removingMember)}
        onClose={() => setRemovingMember(null)}
        onConfirm={async () => {
          if (removingMember) {
            await teamService.removeMember(removingMember.id);
            if (viewingId === removingMember.id) setViewingId(null);
            showToast(`Removed ${removingMember.name}.`);
          }
          setRemovingMember(null);
          await refreshAll();
        }}
        title="Remove team member?"
        description={removingMember ? `Remove ${removingMember.name} from the workspace?` : ''}
        confirmLabel="Remove Member"
      />
    </motion.div>
  );
}

export default TeamManagementPage;
