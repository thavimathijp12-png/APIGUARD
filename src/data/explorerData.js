/**
 * Mock data for APIGUARD Phase 3: API Explorer.
 * Contains NO credentials, tokens, passwords, or sensitive auth headers.
 * All simulated responses are explicitly labeled as mock data in the UI.
 */

export const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

export const INITIAL_COLLECTIONS = [
  {
    id: 'col-core-banking',
    name: 'Core Banking Flows',
    description: 'Account balances, KYC verification, and FX spot checks',
    requests: [
      {
        id: 'req-001',
        name: 'Get Account Balance',
        method: 'GET',
        url: 'https://api.apiguardian-demo.internal/v2/accounts/ACC-10492/balance',
        environment: 'Production',
        params: [
          {
            id: 'p-1',
            key: 'includePending',
            value: 'true',
            description: 'Include pending holds',
            enabled: true,
          },
          {
            id: 'p-2',
            key: 'currency',
            value: 'USD',
            description: 'Display currency code',
            enabled: false,
          },
        ],
        headers: [
          {
            id: 'h-1',
            key: 'Accept',
            value: 'application/json',
            description: 'Preferred response format',
            enabled: true,
          },
          {
            id: 'h-2',
            key: 'X-Correlation-Id',
            value: 'req-demo-balance-01',
            description: 'Trace identifier',
            enabled: true,
          },
        ],
        bodyType: 'none',
        bodyText: '',
        formData: [],
        updatedAt: '2026-12-24T04:15:00Z',
      },
      {
        id: 'req-002',
        name: 'Verify KYC Document',
        method: 'POST',
        url: 'https://api.apiguardian-demo.internal/v2/accounts/verify-kyc',
        environment: 'Staging',
        params: [],
        headers: [
          {
            id: 'h-3',
            key: 'Content-Type',
            value: 'application/json',
            description: 'JSON request payload',
            enabled: true,
          },
        ],
        bodyType: 'json',
        bodyText: JSON.stringify(
          {
            customerId: 'CUS-88210',
            documentType: 'PASSPORT',
            issuingCountry: 'LKA',
            verifyAddress: true,
          },
          null,
          2
        ),
        formData: [],
        updatedAt: '2026-12-23T16:40:00Z',
      },
    ],
  },
  {
    id: 'col-payments',
    name: 'Payments & Checkout',
    description: 'Authorization capture, refunds, and settlement queries',
    requests: [
      {
        id: 'req-003',
        name: 'Capture Payment Hold',
        method: 'POST',
        url: 'https://api.apiguardian-demo.internal/v3/payments/capture',
        environment: 'Production',
        params: [],
        headers: [
          {
            id: 'h-4',
            key: 'Content-Type',
            value: 'application/json',
            description: 'JSON request payload',
            enabled: true,
          },
          {
            id: 'h-5',
            key: 'Idempotency-Key',
            value: 'idem-capture-2026-01',
            description: 'Prevents duplicate capture',
            enabled: true,
          },
        ],
        bodyType: 'json',
        bodyText: JSON.stringify(
          {
            authorizationId: 'AUTH-99301',
            amount: 245.5,
            currency: 'USD',
            captureFinal: true,
          },
          null,
          2
        ),
        formData: [],
        updatedAt: '2026-12-24T03:55:00Z',
      },
      {
        id: 'req-004',
        name: 'List Settlement Batches',
        method: 'GET',
        url: 'https://api.apiguardian-demo.internal/v2/settlements',
        environment: 'Testing',
        params: [
          { id: 'p-3', key: 'page', value: '1', description: 'Page index', enabled: true },
          { id: 'p-4', key: 'limit', value: '20', description: 'Records per page', enabled: true },
        ],
        headers: [
          { id: 'h-6', key: 'Accept', value: 'application/json', description: '', enabled: true },
        ],
        bodyType: 'none',
        bodyText: '',
        formData: [],
        updatedAt: '2026-12-22T11:20:00Z',
      },
    ],
  },
];

export const INITIAL_HISTORY = [
  {
    id: 'hist-1',
    method: 'GET',
    url: 'https://api.apiguardian-demo.internal/v2/accounts/ACC-10492/balance',
    environment: 'Production',
    status: 200,
    statusText: 'OK',
    durationMs: 92,
    timestamp: '2026-12-24T04:41:00Z',
    snapshot: {
      params: [
        {
          id: 'hp-1',
          key: 'includePending',
          value: 'true',
          description: 'Include pending holds',
          enabled: true,
        },
      ],
      headers: [
        { id: 'hh-1', key: 'Accept', value: 'application/json', description: '', enabled: true },
      ],
      bodyType: 'none',
      bodyText: '',
      formData: [],
    },
  },
  {
    id: 'hist-2',
    method: 'POST',
    url: 'https://api.apiguardian-demo.internal/v3/payments/capture',
    environment: 'Production',
    status: 500,
    statusText: 'Internal Server Error',
    durationMs: 684,
    timestamp: '2026-12-24T04:36:00Z',
    snapshot: {
      params: [],
      headers: [
        {
          id: 'hh-2',
          key: 'Content-Type',
          value: 'application/json',
          description: '',
          enabled: true,
        },
      ],
      bodyType: 'json',
      bodyText: JSON.stringify(
        { authorizationId: 'AUTH-99301', amount: 245.5, currency: 'USD' },
        null,
        2
      ),
      formData: [],
    },
  },
  {
    id: 'hist-3',
    method: 'PUT',
    url: 'https://api.apiguardian-demo.internal/v1/webhooks/wh-209',
    environment: 'Staging',
    status: 404,
    statusText: 'Not Found',
    durationMs: 138,
    timestamp: '2026-12-24T04:18:00Z',
    snapshot: {
      params: [],
      headers: [
        {
          id: 'hh-3',
          key: 'Content-Type',
          value: 'application/json',
          description: '',
          enabled: true,
        },
      ],
      bodyType: 'json',
      bodyText: JSON.stringify({ active: true, events: ['payment.captured'] }, null, 2),
      formData: [],
    },
  },
  {
    id: 'hist-4',
    method: 'DELETE',
    url: 'https://auth.apiguardian-demo.internal/v1/sessions/sess-expired-44',
    environment: 'Testing',
    status: 204,
    statusText: 'No Content',
    durationMs: 74,
    timestamp: '2026-12-24T03:52:00Z',
    snapshot: {
      params: [],
      headers: [],
      bodyType: 'none',
      bodyText: '',
      formData: [],
    },
  },
];

export const SIMULATION_SCENARIOS = [
  { value: 'auto', label: 'Auto (Realistic 2xx)' },
  { value: 'success', label: 'Success (200 OK)' },
  { value: 'client-error', label: 'Client Error (404)' },
  { value: 'server-error', label: 'Server Error (500)' },
  { value: 'network-error', label: 'Network Error' },
  { value: 'timeout', label: 'Timeout (504)' },
];

/**
 * Generates controlled, deterministic mock responses strictly for Phase 3 UI demo.
 * NEVER sends arbitrary user URLs directly from the browser.
 */
export function buildSimulatedResponse({ method, url, environment, scenario = 'auto' }) {
  const effectiveScenario =
    scenario === 'auto'
      ? method === 'POST'
        ? 'created'
        : method === 'DELETE'
          ? 'no-content'
          : 'success'
      : scenario;

  const baseHeaders = [
    { key: 'Content-Type', value: 'application/json; charset=utf-8' },
    { key: 'X-APIGUARD-Mode', value: 'SIMULATED-MOCK' },
    { key: 'X-Environment', value: environment },
    { key: 'X-Request-Id', value: `sim-${Date.now().toString(36)}` },
    { key: 'Cache-Control', value: 'no-store' },
  ];

  if (effectiveScenario === 'network-error') {
    return {
      state: 'network-error',
      simulated: true,
      status: 0,
      statusText: 'Network Error',
      durationMs: 310,
      sizeBytes: 0,
      headers: [],
      body: JSON.stringify(
        {
          error: 'NETWORK_UNREACHABLE',
          message: 'Simulated network failure: could not reach the target upstream service.',
          note: 'In production, requests execute securely via the Spring Boot backend proxy.',
        },
        null,
        2
      ),
      timestamp: new Date().toISOString(),
    };
  }

  if (effectiveScenario === 'timeout') {
    return {
      state: 'timeout',
      simulated: true,
      status: 504,
      statusText: 'Gateway Timeout',
      durationMs: 5000,
      sizeBytes: 214,
      headers: baseHeaders,
      body: JSON.stringify(
        {
          error: 'REQUEST_TIMEOUT',
          message: 'Simulated timeout: upstream service exceeded the configured 5,000 ms limit.',
          targetUrl: url,
        },
        null,
        2
      ),
      timestamp: new Date().toISOString(),
    };
  }

  if (effectiveScenario === 'client-error') {
    const bodyObj = {
      error: 'RESOURCE_NOT_FOUND',
      status: 404,
      message: 'Simulated 404 response: the requested resource was not found.',
      path: url,
      environment,
      timestamp: new Date().toISOString(),
    };
    const body = JSON.stringify(bodyObj, null, 2);
    return {
      state: 'client-error',
      simulated: true,
      status: 404,
      statusText: 'Not Found',
      durationMs: 128,
      sizeBytes: new Blob([body]).size,
      headers: baseHeaders,
      body,
      timestamp: new Date().toISOString(),
    };
  }

  if (effectiveScenario === 'server-error') {
    const bodyObj = {
      error: 'INTERNAL_SERVER_ERROR',
      status: 500,
      message: 'Simulated 500 response: unexpected error while processing request.',
      path: url,
      traceId: `tr-${Math.random().toString(36).slice(2, 10)}`,
      timestamp: new Date().toISOString(),
    };
    const body = JSON.stringify(bodyObj, null, 2);
    return {
      state: 'server-error',
      simulated: true,
      status: 500,
      statusText: 'Internal Server Error',
      durationMs: 642,
      sizeBytes: new Blob([body]).size,
      headers: baseHeaders,
      body,
      timestamp: new Date().toISOString(),
    };
  }

  if (effectiveScenario === 'no-content') {
    return {
      state: 'success',
      simulated: true,
      status: 204,
      statusText: 'No Content',
      durationMs: 78,
      sizeBytes: 0,
      headers: baseHeaders.filter((h) => h.key !== 'Content-Type'),
      body: '',
      timestamp: new Date().toISOString(),
    };
  }

  const isCreated = effectiveScenario === 'created';
  const payload = {
    mock: true,
    notice: 'Simulated response generated by APIGUARD Phase 3 frontend mock engine.',
    request: { method, url, environment },
    data: isCreated
      ? {
          id: `res_${Date.now().toString(36)}`,
          status: 'ACCEPTED',
          processedAt: new Date().toISOString(),
        }
      : {
          accountId: 'ACC-10492',
          currency: 'USD',
          availableBalance: 148250.75,
          ledgerBalance: 150120.0,
          status: 'ACTIVE',
          items: [
            { id: 'txn-101', type: 'CREDIT', amount: 4250.0, label: 'Settlement Batch #88' },
            { id: 'txn-102', type: 'DEBIT', amount: 1869.25, label: 'Merchant Payout' },
          ],
        },
    meta: {
      environment,
      region: 'ap-southeast-1',
      version: 'v2.4.0-mock',
    },
  };
  const body = JSON.stringify(payload, null, 2);

  return {
    state: 'success',
    simulated: true,
    status: isCreated ? 201 : 200,
    statusText: isCreated ? 'Created' : 'OK',
    durationMs: isCreated ? 164 : 112,
    sizeBytes: new Blob([body]).size,
    headers: baseHeaders,
    body,
    timestamp: new Date().toISOString(),
  };
}
