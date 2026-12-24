/**
 * Mock project catalog for the API Registry module (Phase 2).
 * Keep separated from API service stubs for future Spring Boot integration.
 */
export const REGISTRY_PROJECTS = [
  {
    id: 'proj-core-banking',
    name: 'Core Banking',
    code: 'CBNK',
    owner: 'Platform Core Squad',
  },
  {
    id: 'proj-payments',
    name: 'Payments & Checkout',
    code: 'PAY',
    owner: 'Payments Engineering',
  },
  {
    id: 'proj-identity',
    name: 'Identity & Access',
    code: 'IAM',
    owner: 'Security Platform Team',
  },
  {
    id: 'proj-notifications',
    name: 'Notifications Hub',
    code: 'NOTIF',
    owner: 'Messaging Team',
  },
  {
    id: 'proj-analytics',
    name: 'Risk & Analytics',
    code: 'RISK',
    owner: 'Data Engineering',
  },
];

export const PROJECT_OPTIONS = REGISTRY_PROJECTS.map((project) => ({
  value: project.name,
  label: project.name,
}));
