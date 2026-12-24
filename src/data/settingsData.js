/**
 * Isolated mock defaults for Phase 9B: Settings.
 * Harmless appearance preferences may be saved to localStorage;
 * no passwords, tokens, or sensitive credentials are stored.
 */

export const APPEARANCE_STORAGE_KEY = 'apiguardian_appearance_prefs';

export const DEFAULT_PROFILE_SETTINGS = {
  displayName: 'Thavisha Perera',
  email: 'thavisha.perera@apiguardian-demo.internal',
  initials: 'TP',
  jobTitle: 'Lead Frontend Engineer',
  timezone: 'Asia/Colombo',
};

export const DEFAULT_WORKSPACE_SETTINGS = {
  workspaceName: 'Core Banking APIs',
  description:
    'Primary enterprise workspace for core banking REST APIs, SLA tracking, and automated contract suites.',
  initials: 'CB',
  defaultEnvironment: 'Production',
  autoTagNewApis: true,
  requireApprovalForDelete: true,
};

export const DEFAULT_APPEARANCE_SETTINGS = {
  theme: 'light',
  density: 'comfortable',
};

export const DEFAULT_NOTIFICATION_SETTINGS = {
  incidentNotifications: true,
  monitoringAlerts: true,
  testExecutionUpdates: true,
  weeklyReports: false,
  teamActivity: true,
};

export const DEFAULT_GENERAL_SETTINGS = {
  dateFormat: 'MMM DD, YYYY',
  timeFormat: '12h',
  timezone: 'Asia/Colombo',
  defaultLandingPage: '/',
  language: 'English (US)',
};

export const MOCK_SECURITY_OVERVIEW = {
  authStatus: 'Demo Session (Frontend Mock Mode)',
  role: 'Admin (Simulated)',
  sessions: [
    {
      id: 'sess-1',
      device: 'Chrome · Windows 11',
      location: 'Colombo, LK (mock)',
      lastActive: 'Active now',
    },
    {
      id: 'sess-2',
      device: 'Edge · Windows 11',
      location: 'Colombo, LK (mock)',
      lastActive: '2 days ago',
    },
  ],
  recentActivity: [
    { id: 'sec-1', event: 'Signed into mock frontend workspace', time: 'Today, 10:00 AM' },
    { id: 'sec-2', event: 'Viewed API Registry configuration', time: 'Today, 10:14 AM' },
    { id: 'sec-3', event: 'Exported simulated report RPT-4021', time: 'Today, 10:39 AM' },
  ],
  recommendations: [
    'Enable server-side OAuth2 / SSO with Spring Boot Security before production rollout.',
    'Enforce RBAC authorization checks on every backend REST endpoint.',
    'Enable MFA for Administrator and Team Lead accounts at the identity provider.',
  ],
};

export const TIMEZONE_OPTIONS = [
  { value: 'Asia/Colombo', label: 'Asia/Colombo (UTC+05:30)' },
  { value: 'UTC', label: 'UTC (UTC+00:00)' },
  { value: 'America/New_York', label: 'America/New_York (UTC-05:00)' },
  { value: 'Europe/London', label: 'Europe/London (UTC+00:00)' },
  { value: 'Asia/Singapore', label: 'Asia/Singapore (UTC+08:00)' },
];

export const LANDING_PAGE_OPTIONS = [
  { value: '/', label: 'Dashboard' },
  { value: '/registry', label: 'API Registry' },
  { value: '/explorer', label: 'API Explorer' },
  { value: '/testing', label: 'Test Management' },
  { value: '/monitoring', label: 'Monitoring' },
  { value: '/incidents', label: 'Incidents' },
  { value: '/analytics', label: 'Performance Analytics' },
  { value: '/reports', label: 'Reports' },
];
