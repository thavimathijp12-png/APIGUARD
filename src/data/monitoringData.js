import { INITIAL_REGISTERED_APIS } from './registryApis';

/**
 * Isolated mock monitoring data for Phase 5: API Monitoring.
 * Reuses endpoint definitions from src/data/registryApis.js without duplicating
 * raw endpoint records unnecessarily.
 *
 * ALL values are MOCK DATA / SIMULATED MONITORING.
 * No real browser requests or background polling jobs are executed.
 */

export const CHECK_INTERVAL_OPTIONS = [
  { value: '1m', label: '1 minute' },
  { value: '5m', label: '5 minutes' },
  { value: '10m', label: '10 minutes' },
  { value: '15m', label: '15 minutes' },
  { value: '30m', label: '30 minutes' },
  { value: '1h', label: '1 hour' },
];

function mapHealthStatus(registryStatus, monitoringEnabled) {
  if (!monitoringEnabled) return 'Paused';
  if (registryStatus === 'Failed') return 'Down';
  if (registryStatus === 'Degraded') return 'Degraded';
  return 'Healthy';
}

const DEFAULT_INTERVALS = [
  '1m',
  '5m',
  '5m',
  '1m',
  '10m',
  '15m',
  '5m',
  '10m',
  '5m',
  '1m',
  '30m',
  '15m',
  '5m',
  '1h',
  '10m',
];

export const INITIAL_MONITORED_APIS = INITIAL_REGISTERED_APIS.map((api, idx) => {
  const healthStatus = mapHealthStatus(api.status, api.monitoringEnabled);
  const avg = api.avgResponseTimeMs > 0 ? api.avgResponseTimeMs : 0;
  const uptime =
    healthStatus === 'Down'
      ? Number((97.4 + (idx % 3) * 0.4).toFixed(2))
      : healthStatus === 'Degraded'
        ? Number((99.1 + (idx % 3) * 0.15).toFixed(2))
        : healthStatus === 'Paused'
          ? 99.5
          : Number((99.85 + (idx % 4) * 0.04).toFixed(2));

  return {
    id: `mon-${api.id}`,
    apiId: api.id,
    monitoringName: `${api.name} Monitor`,
    name: api.name,
    url: api.url,
    method: api.method,
    environment: api.environment,
    project: api.project,
    healthStatus,
    monitoringEnabled: api.monitoringEnabled,
    uptimePercent: Math.min(uptime, 100),
    uptime24h: Math.min(Number((uptime + (healthStatus === 'Down' ? -0.3 : 0.03)).toFixed(2)), 100),
    uptime7d: Math.min(uptime, 100),
    uptime30d: Math.min(Number((uptime + 0.05).toFixed(2)), 100),
    avgResponseTimeMs: avg,
    minResponseTimeMs: avg > 0 ? Math.max(28, Math.round(avg * 0.58)) : 0,
    maxResponseTimeMs: avg > 0 ? Math.round(avg * 2.15) : 0,
    p95ResponseTimeMs: avg > 0 ? Math.round(avg * 1.62) : 0,
    lastChecked: api.lastChecked,
    lastSuccessAt: healthStatus === 'Down' ? '2026-12-24T03:50:00Z' : api.lastChecked,
    lastFailureAt:
      healthStatus === 'Down' || healthStatus === 'Degraded'
        ? '2026-12-24T04:36:00Z'
        : '2026-12-22T14:15:00Z',
    checkInterval: DEFAULT_INTERVALS[idx % DEFAULT_INTERVALS.length],
    requestTimeoutMs: api.requestTimeoutMs || 5000,
    expectedStatusCode: api.expectedStatusCode || 200,
    retryCount: healthStatus === 'Healthy' ? 2 : 3,
    alertThresholdMs: healthStatus === 'Down' ? 500 : 400,
  };
});

export const UPTIME_TREND_DATA = {
  '24h': [
    { label: '00:00', uptime: 99.94, target: 99.9 },
    { label: '04:00', uptime: 99.96, target: 99.9 },
    { label: '08:00', uptime: 99.88, target: 99.9 },
    { label: '12:00', uptime: 99.72, target: 99.9 },
    { label: '16:00', uptime: 99.85, target: 99.9 },
    { label: '20:00', uptime: 99.91, target: 99.9 },
  ],
  '7d': [
    { label: 'Mon', uptime: 99.92, target: 99.9 },
    { label: 'Tue', uptime: 99.95, target: 99.9 },
    { label: 'Wed', uptime: 99.81, target: 99.9 },
    { label: 'Thu', uptime: 99.74, target: 99.9 },
    { label: 'Fri', uptime: 99.89, target: 99.9 },
    { label: 'Sat', uptime: 99.97, target: 99.9 },
    { label: 'Sun', uptime: 99.93, target: 99.9 },
  ],
  '30d': [
    { label: 'Wk 1', uptime: 99.86, target: 99.9 },
    { label: 'Wk 2', uptime: 99.91, target: 99.9 },
    { label: 'Wk 3', uptime: 99.88, target: 99.9 },
    { label: 'Wk 4', uptime: 99.94, target: 99.9 },
  ],
};

export const MONITORING_RESPONSE_TREND = {
  '24h': [
    { label: '00:00', avgMs: 132, p95Ms: 248 },
    { label: '04:00', avgMs: 121, p95Ms: 220 },
    { label: '08:00', avgMs: 164, p95Ms: 318 },
    { label: '12:00', avgMs: 198, p95Ms: 412 },
    { label: '16:00', avgMs: 158, p95Ms: 304 },
    { label: '20:00', avgMs: 141, p95Ms: 272 },
  ],
  '7d': [
    { label: 'Mon', avgMs: 154, p95Ms: 310 },
    { label: 'Tue', avgMs: 162, p95Ms: 332 },
    { label: 'Wed', avgMs: 171, p95Ms: 365 },
    { label: 'Thu', avgMs: 184, p95Ms: 404 },
    { label: 'Fri', avgMs: 149, p95Ms: 288 },
    { label: 'Sat', avgMs: 128, p95Ms: 242 },
    { label: 'Sun', avgMs: 139, p95Ms: 266 },
  ],
  '30d': [
    { label: 'Wk 1', avgMs: 176, p95Ms: 382 },
    { label: 'Wk 2', avgMs: 168, p95Ms: 348 },
    { label: 'Wk 3', avgMs: 156, p95Ms: 315 },
    { label: 'Wk 4', avgMs: 144, p95Ms: 279 },
  ],
};

export const MONITORING_ACTIVITY_SERIES = [
  { label: '00:00', healthy: 310, degraded: 12, down: 2 },
  { label: '04:00', healthy: 318, degraded: 8, down: 1 },
  { label: '08:00', healthy: 295, degraded: 21, down: 4 },
  { label: '12:00', healthy: 282, degraded: 28, down: 6 },
  { label: '16:00', healthy: 304, degraded: 16, down: 3 },
  { label: '20:00', healthy: 312, degraded: 11, down: 2 },
];

export const RESPONSE_TIME_DISTRIBUTION = [
  { range: '0-100ms', count: 52 },
  { range: '100-200ms', count: 44 },
  { range: '200-400ms', count: 28 },
  { range: '400-600ms', count: 14 },
  { range: '600ms+', count: 8 },
];

export const FAILURE_FREQUENCY_DATA = [
  { label: 'Mon', failures: 3 },
  { label: 'Tue', failures: 2 },
  { label: 'Wed', failures: 5 },
  { label: 'Thu', failures: 7 },
  { label: 'Fri', failures: 4 },
  { label: 'Sat', failures: 1 },
  { label: 'Sun', failures: 2 },
];

export const INITIAL_MONITORING_HISTORY = [
  {
    id: 'CHK-8841',
    apiName: 'Capture Payment Authorization',
    endpoint: 'https://api.apiguardian-demo.internal/v3/payments/capture',
    timestamp: '2026-12-24T04:40:00Z',
    statusCode: 504,
    responseTimeMs: 684,
    result: 'Down',
    errorMessage: 'Simulated gateway timeout: exceeded 500 ms alert threshold.',
  },
  {
    id: 'CHK-8840',
    apiName: 'Get Account Balance Summary',
    endpoint: 'https://api.apiguardian-demo.internal/v2/accounts/{accountId}/balance',
    timestamp: '2026-12-24T04:41:00Z',
    statusCode: 200,
    responseTimeMs: 92,
    result: 'Healthy',
    errorMessage: '',
  },
  {
    id: 'CHK-8839',
    apiName: 'Update Webhook Subscription',
    endpoint: 'https://api.apiguardian-demo.internal/v1/webhooks/{webhookId}',
    timestamp: '2026-12-24T04:38:00Z',
    statusCode: 200,
    responseTimeMs: 368,
    result: 'Degraded',
    errorMessage: 'Latency elevated above 300 ms warning target.',
  },
  {
    id: 'CHK-8838',
    apiName: 'Issue OAuth2 Access Token',
    endpoint: 'https://auth.apiguardian-demo.internal/oauth2/token',
    timestamp: '2026-12-24T04:41:30Z',
    statusCode: 200,
    responseTimeMs: 118,
    result: 'Healthy',
    errorMessage: '',
  },
  {
    id: 'CHK-8837',
    apiName: 'Process Order Refund',
    endpoint: 'https://api.apiguardian-demo.internal/v2/payments/refunds',
    timestamp: '2026-12-24T04:36:00Z',
    statusCode: 500,
    responseTimeMs: 912,
    result: 'Down',
    errorMessage: 'Simulated HTTP 500 Internal Server Error during settlement check.',
  },
  {
    id: 'CHK-8836',
    apiName: 'Get FX Reference Exchange Rates',
    endpoint: 'https://api.apiguardian-demo.internal/v1/fx/rates',
    timestamp: '2026-12-24T04:39:15Z',
    statusCode: 200,
    responseTimeMs: 412,
    result: 'Degraded',
    errorMessage: 'Upstream feed latency spike detected.',
  },
  {
    id: 'CHK-8835',
    apiName: 'Verify Customer KYC Document',
    endpoint: 'https://api.apiguardian-demo.internal/v2/accounts/verify-kyc',
    timestamp: '2026-12-24T04:39:00Z',
    statusCode: 201,
    responseTimeMs: 214,
    result: 'Healthy',
    errorMessage: '',
  },
  {
    id: 'CHK-8834',
    apiName: 'Delete Expired API Session',
    endpoint: 'https://auth.apiguardian-demo.internal/v1/sessions/{sessionId}',
    timestamp: '2026-12-24T04:40:20Z',
    statusCode: 204,
    responseTimeMs: 74,
    result: 'Healthy',
    errorMessage: '',
  },
  {
    id: 'CHK-8833',
    apiName: 'Evaluate Transaction Fraud Score',
    endpoint: 'https://risk.apiguardian-demo.internal/v1/fraud/score',
    timestamp: '2026-12-23T18:22:00Z',
    statusCode: 200,
    responseTimeMs: 162,
    result: 'Healthy',
    errorMessage: '',
  },
];

export const INITIAL_MONITORING_SCHEDULES = [
  {
    id: 'SCH-101',
    name: 'Core Production Heartbeat',
    environment: 'Production',
    interval: '1m',
    nextRunAt: '2026-12-24T04:45:00Z',
    enabled: true,
    apiCount: 8,
  },
  {
    id: 'SCH-102',
    name: 'Payments SLA High-Frequency Check',
    environment: 'Production',
    interval: '5m',
    nextRunAt: '2026-12-24T04:48:00Z',
    enabled: true,
    apiCount: 3,
  },
  {
    id: 'SCH-103',
    name: 'Staging Release Readiness Probe',
    environment: 'Staging',
    interval: '15m',
    nextRunAt: '2026-12-24T05:00:00Z',
    enabled: true,
    apiCount: 4,
  },
  {
    id: 'SCH-104',
    name: 'Dev Sandbox Smoke Checks',
    environment: 'Development',
    interval: '1h',
    nextRunAt: '2026-12-24T05:30:00Z',
    enabled: false,
    apiCount: 2,
  },
];

export const RECENT_MONITORING_ACTIVITY = [
  {
    id: 'ma-1',
    type: 'down',
    title: 'Capture Payment Authorization marked Down',
    detail: 'Simulated 504 timeout (684 ms)',
    time: '2m ago',
  },
  {
    id: 'ma-2',
    type: 'degraded',
    title: 'FX Reference Rates latency elevated',
    detail: 'Response time reached 412 ms',
    time: '6m ago',
  },
  {
    id: 'ma-3',
    type: 'healthy',
    title: 'OAuth2 Token probe recovered',
    detail: 'Returned 200 OK in 118 ms',
    time: '14m ago',
  },
  {
    id: 'ma-4',
    type: 'healthy',
    title: 'Core Production Heartbeat completed',
    detail: '6/8 simulated checks healthy',
    time: '21m ago',
  },
];

/**
 * Controlled single-check simulator (never sends network requests).
 */
export function simulateMonitoringCheck(monitoredApi) {
  const roll = Math.random();
  let result = 'Healthy';
  let statusCode = monitoredApi.expectedStatusCode || 200;
  let responseTimeMs = Math.max(
    45,
    Math.round(monitoredApi.avgResponseTimeMs * (0.85 + Math.random() * 0.3)) || 120
  );
  let errorMessage = '';

  if (monitoredApi.healthStatus === 'Down' || roll < 0.12) {
    result = 'Down';
    statusCode = 504;
    responseTimeMs = Math.max(620, monitoredApi.alertThresholdMs + 180);
    errorMessage = 'SIMULATED MONITORING: Upstream timeout exceeded alert threshold.';
  } else if (roll < 0.28) {
    result = 'Degraded';
    responseTimeMs = Math.max(320, monitoredApi.alertThresholdMs + 30);
    errorMessage = 'SIMULATED MONITORING: Elevated latency above SLA warning threshold.';
  }

  return {
    id: `CHK-${Math.floor(1000 + Math.random() * 9000)}`,
    apiName: monitoredApi.name,
    endpoint: monitoredApi.url,
    timestamp: new Date().toISOString(),
    statusCode,
    responseTimeMs,
    result,
    errorMessage,
  };
}
