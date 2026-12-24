/**
 * Mock workspace, user, and notification data for Phase 1 frontend development.
 * Replace with backend API responses in a later integration phase.
 */
export const MOCK_WORKSPACES = [
  {
    id: 'ws-prod-core',
    name: 'Core Banking APIs',
    environment: 'Production',
    region: 'ap-southeast-1',
    apiCount: 148,
  },
  {
    id: 'ws-payments',
    name: 'Payments & Checkout',
    environment: 'Production',
    region: 'us-east-1',
    apiCount: 64,
  },
  {
    id: 'ws-staging',
    name: 'Platform Staging',
    environment: 'Staging',
    region: 'eu-central-1',
    apiCount: 92,
  },
];

export const MOCK_USER = {
  name: 'Thavisha Perera',
  role: 'Lead Frontend Engineer',
  email: 'thavisha.perera@apiguardian.io',
  initials: 'TP',
  organization: 'APIGUARD Enterprise',
};

export const MOCK_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'Latency spike detected on Payment Gateway v3',
    description: 'P95 response time crossed 650 ms threshold in us-east-1.',
    time: '4m ago',
    severity: 'critical',
    read: false,
  },
  {
    id: 'notif-2',
    title: 'Regression suite completed with 2 failures',
    description: 'Checkout Contract Tests finished: 46 passed, 2 failed.',
    time: '22m ago',
    severity: 'warning',
    read: false,
  },
  {
    id: 'notif-3',
    title: 'New API registered in Core Banking',
    description: 'POST /v2/accounts/verify-kyc added by Nimal Silva.',
    time: '1h ago',
    severity: 'info',
    read: false,
  },
  {
    id: 'notif-4',
    title: 'Incident INC-2041 resolved',
    description: 'Auth Token Refresh Service restored to 99.98% uptime.',
    time: '3h ago',
    severity: 'success',
    read: true,
  },
];
