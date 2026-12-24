import apiClient from './apiClient';
import {
  INITIAL_INVITATIONS,
  INITIAL_ROLE_PERMISSIONS,
  INITIAL_TEAM_ACTIVITY,
  INITIAL_TEAM_MEMBERS,
} from '@/data/teamData';

/**
 * Team Management service layer (Phase 9A).
 * Isolated in-memory mock state with `apiClient` retained for future Spring Boot integration.
 */

let membersStore = JSON.parse(JSON.stringify(INITIAL_TEAM_MEMBERS));
let invitationsStore = JSON.parse(JSON.stringify(INITIAL_INVITATIONS));
let permissionsStore = JSON.parse(JSON.stringify(INITIAL_ROLE_PERMISSIONS));
let activityStore = JSON.parse(JSON.stringify(INITIAL_TEAM_ACTIVITY));

const clone = (val) => JSON.parse(JSON.stringify(val));

function logActivity(type, message, actor = 'Thavisha Perera') {
  activityStore = [
    {
      id: `ta-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      type,
      actor,
      message,
      timestamp: new Date().toISOString(),
    },
    ...activityStore,
  ];
}

export const teamService = {
  client: apiClient,

  async getTeamMembers() {
    return clone(membersStore);
  },

  async getMemberById(id) {
    const found = membersStore.find((m) => m.id === id);
    return found ? clone(found) : null;
  },

  async createMember(data) {
    const now = new Date().toISOString();
    const created = {
      id: `MBR-${109 + membersStore.length}`,
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      role: data.role,
      workspace: data.workspace,
      status: 'Active',
      joinedDate: now,
      lastActive: now,
      jobTitle: data.jobTitle?.trim() || data.role,
    };
    membersStore = [created, ...membersStore];
    logActivity('added', `Added ${created.name} as ${created.role} in ${created.workspace}.`);
    return clone(created);
  },

  async updateMember(id, data) {
    membersStore = membersStore.map((m) => (m.id === id ? { ...m, ...data } : m));
    const found = membersStore.find((m) => m.id === id);
    if (found) logActivity('role', `Updated profile details for ${found.name}.`);
    return found ? clone(found) : null;
  },

  async updateMemberRole(id, role) {
    const target = membersStore.find((m) => m.id === id);
    membersStore = membersStore.map((m) => (m.id === id ? { ...m, role } : m));
    if (target) logActivity('role', `Changed ${target.name} role from ${target.role} to ${role}.`);
    return this.getMemberById(id);
  },

  async updateMemberStatus(id, status) {
    const target = membersStore.find((m) => m.id === id);
    membersStore = membersStore.map((m) => (m.id === id ? { ...m, status } : m));
    if (target)
      logActivity('status', `${status === 'Active' ? 'Activated' : 'Deactivated'} ${target.name}.`);
    return this.getMemberById(id);
  },

  async removeMember(id) {
    const target = membersStore.find((m) => m.id === id);
    membersStore = membersStore.filter((m) => m.id !== id);
    if (target) logActivity('removed', `Removed ${target.name} from the workspace.`);
    return true;
  },

  async getInvitations() {
    return clone(invitationsStore);
  },

  async createInvitation(data) {
    const created = {
      id: `INV-${504 + invitationsStore.length}`,
      email: data.email.trim().toLowerCase(),
      role: data.role,
      workspace: data.workspace,
      status: 'Pending',
      invitedBy: 'Thavisha Perera',
      createdAt: new Date().toISOString(),
    };
    invitationsStore = [created, ...invitationsStore];
    logActivity('invited', `Created simulated invitation for ${created.email} as ${created.role}.`);
    return clone(created);
  },

  async cancelInvitation(id) {
    const target = invitationsStore.find((i) => i.id === id);
    invitationsStore = invitationsStore.filter((i) => i.id !== id);
    if (target) logActivity('cancelled', `Cancelled invitation for ${target.email}.`);
    return true;
  },

  async resendInvitation(id) {
    const target = invitationsStore.find((i) => i.id === id);
    if (target) {
      invitationsStore = invitationsStore.map((i) =>
        i.id === id ? { ...i, createdAt: new Date().toISOString() } : i
      );
      logActivity('invited', `Resent simulated invitation to ${target.email}.`);
    }
    return true;
  },

  async getRolePermissions() {
    return clone(permissionsStore);
  },

  async updateRolePermissions(role, permissions) {
    permissionsStore = { ...permissionsStore, [role]: clone(permissions) };
    logActivity('role', `Updated simulated permissions matrix for role ${role}.`);
    return clone(permissionsStore);
  },

  async getTeamActivity() {
    return clone(activityStore);
  },
};

export default teamService;
