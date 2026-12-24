/**
 * Isolated deterministic mock data for Phase 6: Incident Management.
 * Clearly labeled as SIMULATED / MOCK DATA throughout the UI.
 * No real production alerts or external API calls are made.
 */

export const INCIDENT_SEVERITIES = ['Critical', 'High', 'Medium', 'Low'];

export const INCIDENT_STATUSES = [
  'Open',
  'Investigating',
  'Identified',
  'Monitoring',
  'Resolved',
];

export const INCIDENT_TEAM_MEMBERS = [
  { id: 'usr-1', name: 'Dinithi Jayawardena', role: 'SRE Lead', initials: 'DJ' },
  { id: 'usr-2', name: 'Ruwan Wickramasinghe', role: 'Backend Engineer', initials: 'RW' },
  { id: 'usr-3', name: 'Amaya Senanayake', role: 'QA Lead', initials: 'AS' },
  { id: 'usr-4', name: 'Kasun Fernando', role: 'Platform Architect', initials: 'KF' },
  { id: 'usr-5', name: 'Nimal Silva', role: 'API Developer', initials: 'NS' },
];

export const INCIDENT_API_OPTIONS = [
  'Capture Payment Authorization',
  'Process Order Refund',
  'Update Webhook Subscription',
  'Get FX Reference Exchange Rates',
  'Issue OAuth2 Access Token',
  'Get Account Balance Summary',
  'Verify Customer KYC Document',
];

export const INITIAL_INCIDENTS = [
  {
    id: 'INC-2044',
    title: 'Elevated P95 latency on POST /v3/payments/capture',
    description:
      'Automated simulated monitoring flagged three consecutive probe checks exceeding the 500 ms P95 latency threshold in Production. Downstream settlement database connection waits are suspected.',
    affectedApi: 'Capture Payment Authorization',
    endpointUrl: 'https://api.apiguardian-demo.internal/v3/payments/capture',
    environment: 'Production',
    severity: 'Critical',
    status: 'Investigating',
    assigneeId: 'usr-1',
    assigneeName: 'Dinithi Jayawardena',
    relatedCheckId: 'CHK-8841',
    relatedExecutionId: 'EXE-9040',
    errorDetails: {
      statusCode: 504,
      message: 'Simulated Gateway Timeout: upstream exceeded 500 ms alert threshold (actual: 684 ms).',
      sampleResponse: JSON.stringify(
        {
          error: 'GATEWAY_TIMEOUT',
          status: 504,
          mock: true,
          traceId: 'sim-trace-inc2044',
        },
        null,
        2
      ),
    },
    createdAt: '2026-12-24T04:15:00Z',
    updatedAt: '2026-12-24T04:40:00Z',
    resolutionMinutes: null,
    timeline: [
      {
        id: 'tl-2044-1',
        type: 'created',
        actor: 'Automated Monitor (Mock)',
        message: 'Incident created after 3 consecutive simulated threshold violations.',
        timestamp: '2026-12-24T04:15:00Z',
      },
      {
        id: 'tl-2044-2',
        type: 'assigned',
        actor: 'On-Call Router (Mock)',
        message: 'Assigned to Dinithi Jayawardena.',
        timestamp: '2026-12-24T04:18:00Z',
      },
      {
        id: 'tl-2044-3',
        type: 'status',
        actor: 'Dinithi Jayawardena',
        message: 'Status changed from Open to Investigating.',
        timestamp: '2026-12-24T04:22:00Z',
      },
      {
        id: 'tl-2044-4',
        type: 'comment',
        actor: 'Dinithi Jayawardena',
        message: 'Added an investigation note regarding connection pool saturation.',
        timestamp: '2026-12-24T04:40:00Z',
      },
    ],
    comments: [
      {
        id: 'cmt-2044-1',
        author: 'Dinithi Jayawardena',
        role: 'SRE Lead',
        message: 'Reviewing simulated pool metrics. Capture retries spiked briefly during peak batch settlement.',
        timestamp: '2026-12-24T04:40:00Z',
      },
    ],
  },
  {
    id: 'INC-2043',
    title: 'Intermittent 500 responses on Order Refund endpoint',
    description:
      'Staging synthetic tests reported assertion mismatches and intermittent HTTP 500 responses on partial refund payloads.',
    affectedApi: 'Process Order Refund',
    endpointUrl: 'https://api.apiguardian-demo.internal/v2/payments/refunds',
    environment: 'Staging',
    severity: 'High',
    status: 'Open',
    assigneeId: 'usr-2',
    assigneeName: 'Ruwan Wickramasinghe',
    relatedCheckId: 'CHK-8837',
    relatedExecutionId: 'EXE-9038',
    errorDetails: {
      statusCode: 500,
      message: 'Simulated HTTP 500 Internal Server Error during partial refund validation.',
      sampleResponse: JSON.stringify(
        {
          error: 'REFUND_STATE_MISMATCH',
          status: 500,
          mock: true,
        },
        null,
        2
      ),
    },
    createdAt: '2026-12-24T03:45:00Z',
    updatedAt: '2026-12-24T03:58:00Z',
    resolutionMinutes: null,
    timeline: [
      {
        id: 'tl-2043-1',
        type: 'created',
        actor: 'Test Runner (Mock)',
        message: 'Incident created following TC-1006 failure.',
        timestamp: '2026-12-24T03:45:00Z',
      },
      {
        id: 'tl-2043-2',
        type: 'assigned',
        actor: 'Amaya Senanayake',
        message: 'Assigned to Ruwan Wickramasinghe.',
        timestamp: '2026-12-24T03:58:00Z',
      },
    ],
    comments: [],
  },
  {
    id: 'INC-2042',
    title: 'Latency elevation on Webhook Subscription updates',
    description:
      'Webhook callback updates exceeded the 300 ms warning target across multiple simulated regions.',
    affectedApi: 'Update Webhook Subscription',
    endpointUrl: 'https://api.apiguardian-demo.internal/v1/webhooks/{webhookId}',
    environment: 'Production',
    severity: 'Medium',
    status: 'Monitoring',
    assigneeId: 'usr-3',
    assigneeName: 'Amaya Senanayake',
    relatedCheckId: 'CHK-8839',
    relatedExecutionId: 'EXE-9036',
    errorDetails: {
      statusCode: 200,
      message: 'Elevated latency observed (368 ms vs 300 ms warning target).',
      sampleResponse: JSON.stringify(
        { status: 'OK', latencyMs: 368, mock: true },
        null,
        2
      ),
    },
    createdAt: '2026-12-24T01:30:00Z',
    updatedAt: '2026-12-24T04:12:00Z',
    resolutionMinutes: null,
    timeline: [
      {
        id: 'tl-2042-1',
        type: 'created',
        actor: 'Automated Monitor (Mock)',
        message: 'Incident opened for elevated webhook update latency.',
        timestamp: '2026-12-24T01:30:00Z',
      },
      {
        id: 'tl-2042-2',
        type: 'status',
        actor: 'Amaya Senanayake',
        message: 'Status changed to Monitoring after cache warm-up.',
        timestamp: '2026-12-24T04:12:00Z',
      },
    ],
    comments: [
      {
        id: 'cmt-2042-1',
        author: 'Amaya Senanayake',
        role: 'QA Lead',
        message: 'Latency has stabilized below 370 ms. Keeping under observation for another cycle.',
        timestamp: '2026-12-24T04:12:00Z',
      },
    ],
  },
  {
    id: 'INC-2041',
    title: 'FX Reference Rates feed latency spike',
    description:
      'External market-data simulation indicated upstream spot rate response delays in Production.',
    affectedApi: 'Get FX Reference Exchange Rates',
    endpointUrl: 'https://api.apiguardian-demo.internal/v1/fx/rates',
    environment: 'Production',
    severity: 'Medium',
    status: 'Identified',
    assigneeId: 'usr-5',
    assigneeName: 'Nimal Silva',
    relatedCheckId: 'CHK-8836',
    relatedExecutionId: 'EXE-9037',
    errorDetails: {
      statusCode: 200,
      message: 'Upstream FX feed spike (412 ms avg).',
      sampleResponse: JSON.stringify({ pair: 'USD/LKR', latencyMs: 412, mock: true }, null, 2),
    },
    createdAt: '2026-12-23T22:10:00Z',
    updatedAt: '2026-12-24T02:05:00Z',
    resolutionMinutes: null,
    timeline: [
      {
        id: 'tl-2041-1',
        type: 'created',
        actor: 'Automated Monitor (Mock)',
        message: 'Incident created for FX rate latency spike.',
        timestamp: '2026-12-23T22:10:00Z',
      },
      {
        id: 'tl-2041-2',
        type: 'status',
        actor: 'Nimal Silva',
        message: 'Root cause identified in fallback cache TTL configuration.',
        timestamp: '2026-12-24T02:05:00Z',
      },
    ],
    comments: [],
  },
  {
    id: 'INC-2040',
    title: 'Auth token refresh endpoint timeout spike',
    description:
      'Temporary token refresh slowdowns occurred during key rotation window and were resolved automatically.',
    affectedApi: 'Issue OAuth2 Access Token',
    endpointUrl: 'https://auth.apiguardian-demo.internal/oauth2/token',
    environment: 'Production',
    severity: 'High',
    status: 'Resolved',
    assigneeId: 'usr-4',
    assigneeName: 'Kasun Fernando',
    relatedCheckId: 'CHK-8838',
    relatedExecutionId: 'EXE-9039',
    errorDetails: {
      statusCode: 504,
      message: 'Resolved: transient timeout during simulated signing key rotation.',
      sampleResponse: JSON.stringify({ status: 'RECOVERED', latencyMs: 118, mock: true }, null, 2),
    },
    createdAt: '2026-12-23T14:20:00Z',
    updatedAt: '2026-12-23T15:08:00Z',
    resolutionMinutes: 48,
    timeline: [
      {
        id: 'tl-2040-1',
        type: 'created',
        actor: 'Automated Monitor (Mock)',
        message: 'Incident created for OAuth2 refresh timeout spike.',
        timestamp: '2026-12-23T14:20:00Z',
      },
      {
        id: 'tl-2040-2',
        type: 'resolved',
        actor: 'Kasun Fernando',
        message: 'Incident resolved after restoring pool size. Latency returned to 118 ms.',
        timestamp: '2026-12-23T15:08:00Z',
      },
    ],
    comments: [
      {
        id: 'cmt-2040-1',
        author: 'Kasun Fernando',
        role: 'Platform Architect',
        message: 'Post-recovery check passed. Keeping rotation window buffered.',
        timestamp: '2026-12-23T15:08:00Z',
      },
    ],
  },
  {
    id: 'INC-2039',
    title: 'Minor schema formatting drift in KYC staging response',
    description:
      'Optional metadata field ordering changed in staging mock contract check.',
    affectedApi: 'Verify Customer KYC Document',
    endpointUrl: 'https://api.apiguardian-demo.internal/v2/accounts/verify-kyc',
    environment: 'Staging',
    severity: 'Low',
    status: 'Resolved',
    assigneeId: 'usr-3',
    assigneeName: 'Amaya Senanayake',
    relatedCheckId: 'CHK-8835',
    relatedExecutionId: 'EXE-9037',
    errorDetails: {
      statusCode: 201,
      message: 'Resolved: updated contract assertion ordering.',
      sampleResponse: JSON.stringify({ status: 'ACCEPTED', mock: true }, null, 2),
    },
    createdAt: '2026-12-22T09:00:00Z',
    updatedAt: '2026-12-22T09:34:00Z',
    resolutionMinutes: 34,
    timeline: [
      {
        id: 'tl-2039-1',
        type: 'created',
        actor: 'Test Runner (Mock)',
        message: 'Low-severity drift incident opened.',
        timestamp: '2026-12-22T09:00:00Z',
      },
      {
        id: 'tl-2039-2',
        type: 'resolved',
        actor: 'Amaya Senanayake',
        message: 'Marked Resolved after staging verification.',
        timestamp: '2026-12-22T09:34:00Z',
      },
    ],
    comments: [],
  },
  {
    id: 'INC-2038',
    title: 'Balance summary cache invalidation delay',
    description:
      'Brief staleness observed in Testing environment following ledger batch update.',
    affectedApi: 'Get Account Balance Summary',
    endpointUrl: 'https://api.apiguardian-demo.internal/v2/accounts/{accountId}/balance',
    environment: 'Testing',
    severity: 'Low',
    status: 'Resolved',
    assigneeId: 'usr-2',
    assigneeName: 'Ruwan Wickramasinghe',
    relatedCheckId: 'CHK-8840',
    relatedExecutionId: 'EXE-9041',
    errorDetails: {
      statusCode: 200,
      message: 'Resolved: cache eviction webhook confirmed active.',
      sampleResponse: JSON.stringify({ status: 'ACTIVE', mock: true }, null, 2),
    },
    createdAt: '2026-12-21T11:10:00Z',
    updatedAt: '2026-12-21T12:02:00Z',
    resolutionMinutes: 52,
    timeline: [
      {
        id: 'tl-2038-1',
        type: 'created',
        actor: 'Automated Monitor (Mock)',
        message: 'Incident created in Testing environment.',
        timestamp: '2026-12-21T11:10:00Z',
      },
      {
        id: 'tl-2038-2',
        type: 'resolved',
        actor: 'Ruwan Wickramasinghe',
        message: 'Resolved after cache flush.',
        timestamp: '2026-12-21T12:02:00Z',
      },
    ],
    comments: [],
  },
];

export const INCIDENT_TREND_BY_RANGE = {
  '24h': [
    { label: '00:00', opened: 1, resolved: 1 },
    { label: '04:00', opened: 2, resolved: 0 },
    { label: '08:00', opened: 1, resolved: 2 },
    { label: '12:00', opened: 3, resolved: 1 },
    { label: '16:00', opened: 1, resolved: 2 },
    { label: '20:00', opened: 0, resolved: 1 },
  ],
  '7d': [
    { label: 'Mon', opened: 2, resolved: 2 },
    { label: 'Tue', opened: 1, resolved: 1 },
    { label: 'Wed', opened: 3, resolved: 2 },
    { label: 'Thu', opened: 2, resolved: 3 },
    { label: 'Fri', opened: 4, resolved: 2 },
    { label: 'Sat', opened: 1, resolved: 2 },
    { label: 'Sun', opened: 2, resolved: 1 },
  ],
  '30d': [
    { label: 'Wk 1', opened: 9, resolved: 8 },
    { label: 'Wk 2', opened: 7, resolved: 7 },
    { label: 'Wk 3', opened: 11, resolved: 9 },
    { label: 'Wk 4', opened: 6, resolved: 7 },
  ],
};

export const ANALYTICS_METRICS_BY_RANGE = {
  '24h': { mttaMinutes: 9, mttrMinutes: 42 },
  '7d': { mttaMinutes: 12, mttrMinutes: 45 },
  '30d': { mttaMinutes: 15, mttrMinutes: 51 },
};
