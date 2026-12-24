import { INITIAL_REGISTERED_APIS } from './registryApis';

/**
 * Isolated deterministic mock data for Phase 7: Performance Analytics.
 * Reuses endpoint records from src/data/registryApis.js.
 * ALL values are MOCK DATA — no external API calls or real telemetry are used.
 */

export const PERFORMANCE_TIME_RANGES = [
  { value: '1h', label: 'Last 1 Hour' },
  { value: '24h', label: 'Last 24 Hours' },
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
];

const RANGE_MULTIPLIER = {
  '1h': 1,
  '24h': 18,
  '7d': 115,
  '30d': 460,
};

function getPerformanceStatus(avgMs, errorRate) {
  if (errorRate >= 4 || avgMs >= 500) return 'Critical';
  if (errorRate >= 1.5 || avgMs >= 260) return 'Degraded';
  if (avgMs <= 120 && errorRate < 0.5) return 'Excellent';
  return 'Good';
}

export const ENDPOINT_PERFORMANCE_DATA = INITIAL_REGISTERED_APIS.map((api, idx) => {
  const avgLatencyMs = api.avgResponseTimeMs > 0 ? api.avgResponseTimeMs : 110 + (idx % 5) * 18;
  const p50Ms = Math.round(avgLatencyMs * 0.92);
  const p90Ms = Math.round(avgLatencyMs * 1.42);
  const p95Ms = Math.round(avgLatencyMs * 1.65);
  const p99Ms = Math.round(avgLatencyMs * 2.18);
  const minMs = Math.max(24, Math.round(avgLatencyMs * 0.48));
  const maxMs = Math.round(avgLatencyMs * 2.65);

  const baseRequests = 4200 + ((idx * 1731) % 14500);
  const errorRate =
    api.status === 'Failed'
      ? Number((4.8 + (idx % 3) * 0.7).toFixed(2))
      : api.status === 'Degraded'
        ? Number((1.9 + (idx % 2) * 0.6).toFixed(2))
        : Number((0.18 + (idx % 4) * 0.09).toFixed(2));
  const successRate = Number((100 - errorRate).toFixed(2));
  const rps = Number((baseRequests / 3600).toFixed(2));
  const rpm = Math.round(baseRequests / 60);
  const uptime =
    api.status === 'Failed'
      ? 97.6
      : api.status === 'Degraded'
        ? 99.18
        : Number((99.86 + (idx % 3) * 0.04).toFixed(2));

  return {
    id: api.id,
    name: api.name,
    endpoint: api.url,
    method: api.method,
    environment: api.environment,
    project: api.project,
    avgLatencyMs,
    p50Ms,
    p90Ms,
    p95Ms,
    p99Ms,
    minMs,
    maxMs,
    baseRequests,
    rps,
    rpm,
    successRate,
    errorRate,
    uptime,
    status: getPerformanceStatus(avgLatencyMs, errorRate),
  };
});

export function buildOverviewForRange(range = '24h') {
  const mult = RANGE_MULTIPLIER[range] || RANGE_MULTIPLIER['24h'];
  const totalRequests = ENDPOINT_PERFORMANCE_DATA.reduce(
    (sum, ep) => sum + Math.round(ep.baseRequests * mult),
    0
  );
  const avgLatencyMs = Math.round(
    ENDPOINT_PERFORMANCE_DATA.reduce((sum, ep) => sum + ep.avgLatencyMs, 0) /
      ENDPOINT_PERFORMANCE_DATA.length
  );
  const p95Ms = Math.round(
    ENDPOINT_PERFORMANCE_DATA.reduce((sum, ep) => sum + ep.p95Ms, 0) /
      ENDPOINT_PERFORMANCE_DATA.length
  );
  const p99Ms = Math.round(
    ENDPOINT_PERFORMANCE_DATA.reduce((sum, ep) => sum + ep.p99Ms, 0) /
      ENDPOINT_PERFORMANCE_DATA.length
  );
  const errorRate =
    range === '1h' ? 1.12 : range === '24h' ? 1.28 : range === '7d' ? 1.18 : 1.05;
  const failedRequests = Math.round((totalRequests * errorRate) / 100);
  const successfulRequests = totalRequests - failedRequests;
  const successRate = Number((100 - errorRate).toFixed(2));

  return {
    range,
    avgLatencyMs,
    p95Ms,
    p99Ms,
    totalRequests,
    successfulRequests,
    failedRequests,
    successRate,
    errorRate,
  };
}

const LABELS_BY_RANGE = {
  '1h': ['10m', '20m', '30m', '40m', '50m', '60m'],
  '24h': ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
  '7d': ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  '30d': ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'],
};

const WAVE = [0.91, 0.86, 1.05, 1.18, 1.02, 0.94, 0.89];

export function buildLatencyTrends(range = '24h', apiId = 'ALL') {
  const labels = LABELS_BY_RANGE[range] || LABELS_BY_RANGE['24h'];
  const selected =
    apiId && apiId !== 'ALL'
      ? ENDPOINT_PERFORMANCE_DATA.find((e) => e.id === apiId)
      : null;

  const baseAvg = selected ? selected.avgLatencyMs : 158;

  return labels.map((label, idx) => {
    const f = WAVE[idx % WAVE.length];
    const avgMs = Math.round(baseAvg * f);
    return {
      label,
      avgMs,
      p50Ms: Math.round(avgMs * 0.9),
      p90Ms: Math.round(avgMs * 1.42),
      p95Ms: Math.round(avgMs * 1.65),
      p99Ms: Math.round(avgMs * 2.15),
      minMs: Math.max(20, Math.round(avgMs * 0.46)),
      maxMs: Math.round(avgMs * 2.6),
    };
  });
}

export function buildThroughputSeries(range = '24h', apiId = 'ALL') {
  const labels = LABELS_BY_RANGE[range] || LABELS_BY_RANGE['24h'];
  const selected =
    apiId && apiId !== 'ALL'
      ? ENDPOINT_PERFORMANCE_DATA.find((e) => e.id === apiId)
      : null;
  const baseRps = selected ? Math.max(0.8, selected.rps) : 34.5;
  const scale = range === '1h' ? 1 : range === '24h' ? 1.15 : range === '7d' ? 1.08 : 1.22;

  return labels.map((label, idx) => {
    const f = WAVE[idx % WAVE.length];
    const rps = Number((baseRps * f * scale).toFixed(1));
    const rpm = Math.round(rps * 60);
    const total = rpm * 10;
    const failed = Math.max(1, Math.round(total * 0.012));
    return {
      label,
      rps,
      rpm,
      total,
      successful: total - failed,
      failed,
    };
  });
}

export function buildErrorAnalytics(range = '24h') {
  const mult = RANGE_MULTIPLIER[range] || RANGE_MULTIPLIER['24h'];
  const labels = LABELS_BY_RANGE[range] || LABELS_BY_RANGE['24h'];

  const trend = labels.map((label, idx) => {
    const f = WAVE[idx % WAVE.length];
    return {
      label,
      err4xx: Math.round(14 * f * Math.sqrt(mult)),
      err5xx: Math.round(6 * f * Math.sqrt(mult)),
      timeouts: Math.round(3 * f * Math.sqrt(mult)),
      network: Math.round(2 * f * Math.sqrt(mult)),
    };
  });

  const byStatusCode = [
    { code: '400 Bad Request', count: Math.round(42 * Math.sqrt(mult)) },
    { code: '401 Unauthorized', count: Math.round(28 * Math.sqrt(mult)) },
    { code: '404 Not Found', count: Math.round(61 * Math.sqrt(mult)) },
    { code: '429 Rate Limit', count: Math.round(19 * Math.sqrt(mult)) },
    { code: '500 Server Error', count: Math.round(34 * Math.sqrt(mult)) },
    { code: '502 Bad Gateway', count: Math.round(16 * Math.sqrt(mult)) },
    { code: '504 Timeout', count: Math.round(24 * Math.sqrt(mult)) },
  ];

  const totals = trend.reduce(
    (acc, row) => ({
      err4xx: acc.err4xx + row.err4xx,
      err5xx: acc.err5xx + row.err5xx,
      timeouts: acc.timeouts + row.timeouts,
      network: acc.network + row.network,
    }),
    { err4xx: 0, err5xx: 0, timeouts: 0, network: 0 }
  );

  const errorProneApis = [...ENDPOINT_PERFORMANCE_DATA]
    .sort((a, b) => b.errorRate - a.errorRate)
    .slice(0, 5);

  return {
    trend,
    byStatusCode,
    totals,
    errorProneApis,
    overallErrorRate: buildOverviewForRange(range).errorRate,
  };
}

export const LATENCY_DISTRIBUTION_BUCKETS = [
  { bucket: '0–50ms', count: 18 },
  { bucket: '50–100ms', count: 34 },
  { bucket: '100–200ms', count: 42 },
  { bucket: '200–400ms', count: 29 },
  { bucket: '400–700ms', count: 14 },
  { bucket: '700ms+', count: 7 },
];

export const SIMULATED_PERFORMANCE_INSIGHTS = [
  {
    id: 'ins-1',
    category: 'latency-spike',
    severity: 'Critical',
    title: 'Increased latency on Capture Payment Authorization',
    detail: 'Simulated P95 latency reached 1,129 ms (+38% vs previous baseline window).',
    api: 'Capture Payment Authorization',
  },
  {
    id: 'ins-2',
    category: 'high-error',
    severity: 'Critical',
    title: 'Elevated error rate on Process Order Refund',
    detail: 'Simulated error rate stands at 5.50% due to recurring mock HTTP 500 responses.',
    api: 'Process Order Refund',
  },
  {
    id: 'ins-3',
    category: 'slowest',
    severity: 'Warning',
    title: 'Slowest endpoint in Production: Capture Payment',
    detail: 'Average response time of 684 ms exceeds the 300 ms enterprise SLA guideline.',
    api: 'Capture Payment Authorization',
  },
  {
    id: 'ins-4',
    category: 'traffic',
    severity: 'Info',
    title: 'Highest simulated traffic volume endpoint',
    detail: 'List Merchant Settlement Batches recorded the highest simulated request throughput.',
    api: 'List Merchant Settlement Batches',
  },
  {
    id: 'ins-5',
    category: 'improved',
    severity: 'Success',
    title: 'Improved performance on Delete Expired API Session',
    detail: 'Simulated average latency dropped to 74 ms with a 99.82% success rate.',
    api: 'Delete Expired API Session',
  },
];
