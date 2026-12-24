/**
 * Isolated deterministic mock data for Phase 8: Reports & Export.
 * All generated reports are explicitly based on SIMULATED / MOCK DATA.
 * No emails are sent and no real scheduled backend jobs are created.
 */

export const REPORT_CATEGORIES = ['Health', 'Performance', 'Quality', 'Operations', 'Audit'];

export const REPORT_FORMATS = ['CSV', 'JSON', 'PDF (Print)'];

export const REPORT_DATE_RANGES = [
  { value: '24h', label: 'Last 24 Hours' },
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: '90d', label: 'Last 90 Days' },
];

export const SCHEDULE_FREQUENCIES = [
  { value: 'Daily', label: 'Daily' },
  { value: 'Weekly', label: 'Weekly' },
  { value: 'Monthly', label: 'Monthly' },
  { value: 'Custom', label: 'Custom Schedule' },
];

export const AVAILABLE_METRICS = [
  'Total Requests',
  'Success Rate',
  'Error Rate',
  'Avg Latency',
  'P95 Latency',
  'P99 Latency',
  'Uptime %',
  'Test Pass Rate',
  'Open Incidents',
  'MTTR',
];

export const REPORT_TEMPLATES = [
  {
    id: 'tpl-health',
    name: 'API Health Report',
    description:
      'Snapshot of healthy, degraded, down, and paused API endpoints across environments.',
    category: 'Health',
    metrics: ['Uptime %', 'Success Rate', 'Error Rate', 'Open Incidents'],
    defaultFormat: 'JSON',
  },
  {
    id: 'tpl-performance',
    name: 'API Performance Report',
    description:
      'Detailed latency percentiles (Avg/P95/P99), throughput trends, and slowest endpoints.',
    category: 'Performance',
    metrics: ['Avg Latency', 'P95 Latency', 'P99 Latency', 'Total Requests'],
    defaultFormat: 'CSV',
  },
  {
    id: 'tpl-testing',
    name: 'API Test Execution Report',
    description: 'Contract, regression, and assertion-level pass/fail summaries from QA runs.',
    category: 'Quality',
    metrics: ['Test Pass Rate', 'Total Requests', 'Error Rate'],
    defaultFormat: 'CSV',
  },
  {
    id: 'tpl-monitoring',
    name: 'Monitoring Summary Report',
    description: 'Simulated probe results, availability windows, and active schedule coverage.',
    category: 'Operations',
    metrics: ['Uptime %', 'Avg Latency', 'Error Rate'],
    defaultFormat: 'PDF (Print)',
  },
  {
    id: 'tpl-incidents',
    name: 'Incident Summary Report',
    description: 'Breakdown of incidents by severity, status, affected APIs, MTTA, and MTTR.',
    category: 'Operations',
    metrics: ['Open Incidents', 'MTTR', 'Error Rate'],
    defaultFormat: 'PDF (Print)',
  },
  {
    id: 'tpl-errors',
    name: 'Error Analysis Report',
    description: 'HTTP 4xx/5xx error distributions, timeout frequencies, and error-prone APIs.',
    category: 'Performance',
    metrics: ['Error Rate', 'Success Rate', 'Total Requests'],
    defaultFormat: 'CSV',
  },
  {
    id: 'tpl-activity',
    name: 'Workspace Activity Report',
    description: 'Consolidated audit summary of registry changes, tests, monitors, and incidents.',
    category: 'Audit',
    metrics: ['Total Requests', 'Test Pass Rate', 'Open Incidents', 'Uptime %'],
    defaultFormat: 'JSON',
  },
];

export const INITIAL_REPORT_HISTORY = [
  {
    id: 'RPT-4021',
    name: 'Weekly Executive SLA Summary',
    type: 'API Health Report',
    createdBy: 'Thavisha Perera',
    generatedAt: '2026-12-24T04:10:00Z',
    dateRange: '7d',
    format: 'PDF (Print)',
    status: 'Completed',
    workspace: 'Core Banking APIs',
    project: 'Core Banking',
    environment: 'Production',
    metrics: ['Uptime %', 'Success Rate', 'Error Rate', 'Open Incidents'],
    summary:
      'Simulated 7-day executive summary showing 99.91% average uptime across 15 registered endpoints.',
    rows: [
      {
        endpoint: 'Get Account Balance Summary',
        method: 'GET',
        uptime: '99.96%',
        avgLatency: '92 ms',
        errorRate: '0.18%',
        status: 'Healthy',
      },
      {
        endpoint: 'Issue OAuth2 Access Token',
        method: 'POST',
        uptime: '99.94%',
        avgLatency: '118 ms',
        errorRate: '0.24%',
        status: 'Healthy',
      },
      {
        endpoint: 'Capture Payment Authorization',
        method: 'POST',
        uptime: '97.40%',
        avgLatency: '684 ms',
        errorRate: '4.80%',
        status: 'Critical',
      },
      {
        endpoint: 'Update Webhook Subscription',
        method: 'PUT',
        uptime: '99.18%',
        avgLatency: '368 ms',
        errorRate: '1.90%',
        status: 'Degraded',
      },
    ],
    chartData: [
      { label: 'Mon', value: 99.92 },
      { label: 'Tue', value: 99.95 },
      { label: 'Wed', value: 99.81 },
      { label: 'Thu', value: 99.74 },
      { label: 'Fri', value: 99.89 },
      { label: 'Sat', value: 99.97 },
      { label: 'Sun', value: 99.93 },
    ],
  },
  {
    id: 'RPT-4020',
    name: 'Payments Latency Benchmark',
    type: 'API Performance Report',
    createdBy: 'Kasun Fernando',
    generatedAt: '2026-12-23T18:30:00Z',
    dateRange: '30d',
    format: 'CSV',
    status: 'Completed',
    workspace: 'Payments & Checkout',
    project: 'Payments & Checkout',
    environment: 'Production',
    metrics: ['Avg Latency', 'P95 Latency', 'P99 Latency', 'Total Requests'],
    summary:
      'Simulated 30-day latency benchmark highlighting elevated P95 times on payment capture and refund endpoints.',
    rows: [
      {
        endpoint: 'Capture Payment Authorization',
        method: 'POST',
        uptime: '97.40%',
        avgLatency: '684 ms',
        errorRate: '4.80%',
        status: 'Critical',
      },
      {
        endpoint: 'Process Order Refund',
        method: 'POST',
        uptime: '97.80%',
        avgLatency: '912 ms',
        errorRate: '5.50%',
        status: 'Critical',
      },
      {
        endpoint: 'List Merchant Settlement Batches',
        method: 'GET',
        uptime: '99.92%',
        avgLatency: '146 ms',
        errorRate: '0.29%',
        status: 'Good',
      },
    ],
    chartData: [
      { label: 'Wk 1', value: 176 },
      { label: 'Wk 2', value: 168 },
      { label: 'Wk 3', value: 156 },
      { label: 'Wk 4', value: 144 },
    ],
  },
  {
    id: 'RPT-4019',
    name: 'QA Contract Regression Snapshot',
    type: 'API Test Execution Report',
    createdBy: 'Amaya Senanayake',
    generatedAt: '2026-12-23T09:15:00Z',
    dateRange: '7d',
    format: 'JSON',
    status: 'Completed',
    workspace: 'Platform Staging',
    project: 'Core Banking',
    environment: 'Staging',
    metrics: ['Test Pass Rate', 'Total Requests', 'Error Rate'],
    summary: 'Simulated QA summary across contract and schema validation suites.',
    rows: [
      {
        endpoint: 'Verify Customer KYC Document',
        method: 'POST',
        uptime: '99.88%',
        avgLatency: '214 ms',
        errorRate: '0.32%',
        status: 'Good',
      },
      {
        endpoint: 'Patch User Notification Preferences',
        method: 'PATCH',
        uptime: '99.90%',
        avgLatency: '105 ms',
        errorRate: '0.21%',
        status: 'Excellent',
      },
    ],
    chartData: [
      { label: 'Mon', value: 94.2 },
      { label: 'Tue', value: 96.8 },
      { label: 'Wed', value: 95.5 },
      { label: 'Thu', value: 97.4 },
      { label: 'Fri', value: 96.1 },
    ],
  },
  {
    id: 'RPT-4018',
    name: 'Incident Postmortem Digest',
    type: 'Incident Summary Report',
    createdBy: 'Dinithi Jayawardena',
    generatedAt: '2026-12-22T15:40:00Z',
    dateRange: '30d',
    format: 'PDF (Print)',
    status: 'Completed',
    workspace: 'Core Banking APIs',
    project: 'Identity & Access',
    environment: 'Production',
    metrics: ['Open Incidents', 'MTTR', 'Error Rate'],
    summary: 'Simulated incident summary with average MTTR of 45 minutes across resolved alerts.',
    rows: [
      {
        endpoint: 'Issue OAuth2 Access Token',
        method: 'POST',
        uptime: '99.94%',
        avgLatency: '118 ms',
        errorRate: '0.24%',
        status: 'Healthy',
      },
      {
        endpoint: 'Delete Expired API Session',
        method: 'DELETE',
        uptime: '99.97%',
        avgLatency: '74 ms',
        errorRate: '0.18%',
        status: 'Excellent',
      },
    ],
    chartData: [
      { label: 'Wk 1', value: 9 },
      { label: 'Wk 2', value: 7 },
      { label: 'Wk 3', value: 11 },
      { label: 'Wk 4', value: 6 },
    ],
  },
];

export const INITIAL_SCHEDULED_REPORTS = [
  {
    id: 'RSCH-301',
    name: 'Weekly Executive Health Digest',
    templateName: 'API Health Report',
    frequency: 'Weekly',
    format: 'PDF (Print)',
    recipients: 'engineering-leads@example.internal (mock)',
    nextRunAt: '2026-12-29T08:00:00Z',
    enabled: true,
  },
  {
    id: 'RSCH-302',
    name: 'Daily Error & Latency Export',
    templateName: 'Error Analysis Report',
    frequency: 'Daily',
    format: 'CSV',
    recipients: 'sre-oncall@example.internal (mock)',
    nextRunAt: '2026-12-25T06:00:00Z',
    enabled: true,
  },
  {
    id: 'RSCH-303',
    name: 'Monthly Compliance Audit Snapshot',
    templateName: 'Workspace Activity Report',
    frequency: 'Monthly',
    format: 'JSON',
    recipients: 'compliance@example.internal (mock)',
    nextRunAt: '2027-01-01T00:00:00Z',
    enabled: false,
  },
];

export const RECENT_REPORT_ACTIVITY = [
  { id: 'ract-1', text: 'Generated RPT-4021 (Weekly Executive SLA Summary)', time: '30m ago' },
  { id: 'ract-2', text: 'Exported RPT-4020 (Payments Latency Benchmark) as CSV', time: '6h ago' },
  { id: 'ract-3', text: 'Updated simulated schedule RSCH-302 to Daily', time: '1d ago' },
  { id: 'ract-4', text: 'Generated RPT-4019 (QA Contract Regression Snapshot)', time: '1d ago' },
];
