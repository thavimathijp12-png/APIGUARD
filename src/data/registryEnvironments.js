/**
 * Mock environment definitions for the API Registry module (Phase 2).
 * Modular so backend-managed environments can replace this file later.
 */
export const REGISTRY_ENVIRONMENTS = [
  {
    id: 'env-dev',
    value: 'Development',
    label: 'Development',
    shortLabel: 'DEV',
    description: 'Local & feature branch integration endpoints',
  },
  {
    id: 'env-test',
    value: 'Testing',
    label: 'Testing',
    shortLabel: 'QA',
    description: 'Automated contract and regression testing environment',
  },
  {
    id: 'env-staging',
    value: 'Staging',
    label: 'Staging',
    shortLabel: 'STG',
    description: 'Pre-production mirror for release validation',
  },
  {
    id: 'env-prod',
    value: 'Production',
    label: 'Production',
    shortLabel: 'PROD',
    description: 'Live customer-facing enterprise endpoints',
  },
];

export const ENVIRONMENT_OPTIONS = REGISTRY_ENVIRONMENTS.map((env) => ({
  value: env.value,
  label: env.label,
}));
