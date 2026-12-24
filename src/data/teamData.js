/**
 * Isolated mock data for Phase 9A: Team Management.
 * Clearly labeled as SIMULATED / MOCK DATA — no real emails are sent
 * and frontend permissions are simulations until backend auth is integrated.
 */

export const TEAM_ROLES = ['Admin', 'Team Lead', 'Developer', 'Tester', 'Viewer'];

export const TEAM_WORKSPACES = ['Core Banking APIs', 'Payments & Checkout', 'Platform Staging'];

export const PERMISSION_MODULES = [
  'Dashboard',
  'API Registry',
  'API Explorer',
  'Test Management',
  'Monitoring',
  'Incident Management',
  'Performance Analytics',
  'Reports',
  'Team Management',
  'Settings',
];

export const PERMISSION_ACTIONS = ['view', 'create', 'edit', 'delete', 'manage'];

export const INITIAL_TEAM_MEMBERS = [
  {
    id: 'MBR-101',
    name: 'Thavisha Perera',
    email: 'thavisha.perera@apiguardian-demo.internal',
    role: 'Admin',
    workspace: 'Core Banking APIs',
    status: 'Active',
    joinedDate: '2026-01-12T09:00:00Z',
    lastActive: '2026-12-24T04:55:00Z',
    jobTitle: 'Lead Frontend Engineer',
  },
  {
    id: 'MBR-102',
    name: 'Dinithi Jayawardena',
    email: 'dinithi.j@apiguardian-demo.internal',
    role: 'Team Lead',
    workspace: 'Payments & Checkout',
    status: 'Active',
    joinedDate: '2026-02-04T08:30:00Z',
    lastActive: '2026-12-24T04:42:00Z',
    jobTitle: 'SRE Lead',
  },
  {
    id: 'MBR-103',
    name: 'Kasun Fernando',
    email: 'kasun.f@apiguardian-demo.internal',
    role: 'Admin',
    workspace: 'Core Banking APIs',
    status: 'Active',
    joinedDate: '2026-02-18T10:15:00Z',
    lastActive: '2026-12-24T04:30:00Z',
    jobTitle: 'Platform Architect',
  },
  {
    id: 'MBR-104',
    name: 'Amaya Senanayake',
    email: 'amaya.s@apiguardian-demo.internal',
    role: 'Tester',
    workspace: 'Platform Staging',
    status: 'Active',
    joinedDate: '2026-03-22T11:00:00Z',
    lastActive: '2026-12-24T03:58:00Z',
    jobTitle: 'QA Automation Lead',
  },
  {
    id: 'MBR-105',
    name: 'Ruwan Wickramasinghe',
    email: 'ruwan.w@apiguardian-demo.internal',
    role: 'Developer',
    workspace: 'Payments & Checkout',
    status: 'Active',
    joinedDate: '2026-04-10T09:45:00Z',
    lastActive: '2026-12-24T02:20:00Z',
    jobTitle: 'Backend Engineer',
  },
  {
    id: 'MBR-106',
    name: 'Nimal Silva',
    email: 'nimal.s@apiguardian-demo.internal',
    role: 'Developer',
    workspace: 'Core Banking APIs',
    status: 'Active',
    joinedDate: '2026-05-14T08:00:00Z',
    lastActive: '2026-12-23T18:10:00Z',
    jobTitle: 'API Developer',
  },
  {
    id: 'MBR-107',
    name: 'Sanduni De Silva',
    email: 'sanduni.d@apiguardian-demo.internal',
    role: 'Tester',
    workspace: 'Platform Staging',
    status: 'Inactive',
    joinedDate: '2026-07-08T09:30:00Z',
    lastActive: '2026-12-10T14:15:00Z',
    jobTitle: 'QA Engineer',
  },
  {
    id: 'MBR-108',
    name: 'Chathura Bandara',
    email: 'chathura.b@apiguardian-demo.internal',
    role: 'Viewer',
    workspace: 'Core Banking APIs',
    status: 'Active',
    joinedDate: '2026-09-01T10:00:00Z',
    lastActive: '2026-12-23T11:05:00Z',
    jobTitle: 'Product Analyst',
  },
];

export const INITIAL_INVITATIONS = [
  {
    id: 'INV-501',
    email: 'isha.karunaratne@example.internal',
    role: 'Developer',
    workspace: 'Core Banking APIs',
    status: 'Pending',
    invitedBy: 'Thavisha Perera',
    createdAt: '2026-12-23T12:00:00Z',
  },
  {
    id: 'INV-502',
    email: 'mahesh.ratnayake@example.internal',
    role: 'Tester',
    workspace: 'Platform Staging',
    status: 'Pending',
    invitedBy: 'Amaya Senanayake',
    createdAt: '2026-12-22T09:30:00Z',
  },
  {
    id: 'INV-503',
    email: 'chathura.b@apiguardian-demo.internal',
    role: 'Viewer',
    workspace: 'Core Banking APIs',
    status: 'Accepted',
    invitedBy: 'Kasun Fernando',
    createdAt: '2026-08-29T15:20:00Z',
  },
];

function buildRoleDefaults(view, create, edit, del, manage) {
  const perms = {};
  PERMISSION_MODULES.forEach((mod) => {
    perms[mod] = {
      view,
      create: typeof create === 'function' ? create(mod) : create,
      edit: typeof edit === 'function' ? edit(mod) : edit,
      delete: typeof del === 'function' ? del(mod) : del,
      manage: typeof manage === 'function' ? manage(mod) : manage,
    };
  });
  return perms;
}

export const INITIAL_ROLE_PERMISSIONS = {
  Admin: buildRoleDefaults(true, true, true, true, true),
  'Team Lead': buildRoleDefaults(
    true,
    (m) => m !== 'Settings',
    (m) => m !== 'Settings',
    (m) => !['Team Management', 'Settings'].includes(m),
    (m) => !['Team Management', 'Settings'].includes(m)
  ),
  Developer: buildRoleDefaults(
    true,
    (m) => ['API Registry', 'API Explorer', 'Test Management', 'Incident Management'].includes(m),
    (m) => ['API Registry', 'API Explorer', 'Test Management', 'Incident Management'].includes(m),
    (m) => ['API Explorer'].includes(m),
    false
  ),
  Tester: buildRoleDefaults(
    true,
    (m) => ['Test Management', 'API Explorer', 'Incident Management', 'Reports'].includes(m),
    (m) => ['Test Management', 'Incident Management'].includes(m),
    false,
    false
  ),
  Viewer: buildRoleDefaults(true, false, false, false, false),
};

export const TEAM_ACTIVITY_CHART_DATA = [
  { label: 'Mon', actions: 24 },
  { label: 'Tue', actions: 31 },
  { label: 'Wed', actions: 28 },
  { label: 'Thu', actions: 37 },
  { label: 'Fri', actions: 29 },
  { label: 'Sat', actions: 12 },
  { label: 'Sun', actions: 16 },
];

export const INITIAL_TEAM_ACTIVITY = [
  {
    id: 'ta-1',
    type: 'invited',
    actor: 'Thavisha Perera',
    message: 'Invited isha.karunaratne@example.internal as Developer.',
    timestamp: '2026-12-23T12:00:00Z',
  },
  {
    id: 'ta-2',
    type: 'invited',
    actor: 'Amaya Senanayake',
    message: 'Invited mahesh.ratnayake@example.internal as Tester.',
    timestamp: '2026-12-22T09:30:00Z',
  },
  {
    id: 'ta-3',
    type: 'status',
    actor: 'Kasun Fernando',
    message: 'Deactivated Sanduni De Silva in Platform Staging.',
    timestamp: '2026-12-12T16:10:00Z',
  },
  {
    id: 'ta-4',
    type: 'role',
    actor: 'Thavisha Perera',
    message: 'Changed Dinithi Jayawardena role to Team Lead.',
    timestamp: '2026-12-08T10:45:00Z',
  },
  {
    id: 'ta-5',
    type: 'added',
    actor: 'Kasun Fernando',
    message: 'Added Chathura Bandara as Viewer in Core Banking APIs.',
    timestamp: '2026-09-01T10:00:00Z',
  },
];
