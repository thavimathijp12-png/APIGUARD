/**
 * Isolated mock data & controlled simulation helpers for Phase 4: Test Management.
 * Clearly labeled as MOCK EXECUTION throughout the UI — no real HTTP requests are
 * sent from the browser.
 */

export const TEST_TYPES = [
  'Status Code Validation',
  'Response Time Validation',
  'JSON Field Validation',
  'Response Body Validation',
  'Header Validation',
];

export const TEST_PRIORITIES = ['Critical', 'High', 'Medium', 'Low'];

export const ASSERTION_OPERATORS = [
  'Equals',
  'Not Equals',
  'Contains',
  'Does Not Contain',
  'Greater Than',
  'Less Than',
  'Exists',
  'Does Not Exist',
];

export const INITIAL_TEST_CASES = [
  {
    id: 'TC-1001',
    name: 'Verify Account Balance Returns 200 OK',
    description:
      'Confirms balance summary endpoint returns HTTP 200 with currency and availableBalance fields.',
    apiEndpoint: 'https://api.apiguardian-demo.internal/v2/accounts/{accountId}/balance',
    apiName: 'Get Account Balance Summary',
    method: 'GET',
    testType: 'Status Code Validation',
    priority: 'Critical',
    expectedStatusCode: 200,
    expectedResponseTimeMs: 250,
    requestBody: '',
    enabled: true,
    lastExecution: '2026-12-24T04:40:00Z',
    result: 'Passed',
    environment: 'Production',
    assertions: [
      { id: 'as-1', field: 'status_code', operator: 'Equals', expected: '200' },
      { id: 'as-2', field: 'body.currency', operator: 'Exists', expected: '' },
      { id: 'as-3', field: 'response_time_ms', operator: 'Less Than', expected: '250' },
    ],
  },
  {
    id: 'TC-1002',
    name: 'Capture Payment Latency Under SLA',
    description: 'Ensures payment capture settles under the 400 ms SLA ceiling under normal load.',
    apiEndpoint: 'https://api.apiguardian-demo.internal/v3/payments/capture',
    apiName: 'Capture Payment Authorization',
    method: 'POST',
    testType: 'Response Time Validation',
    priority: 'Critical',
    expectedStatusCode: 200,
    expectedResponseTimeMs: 400,
    requestBody: JSON.stringify(
      { authorizationId: 'AUTH-99301', amount: 245.5, currency: 'USD' },
      null,
      2
    ),
    enabled: true,
    lastExecution: '2026-12-24T04:36:00Z',
    result: 'Failed',
    environment: 'Production',
    assertions: [
      { id: 'as-4', field: 'status_code', operator: 'Equals', expected: '200' },
      { id: 'as-5', field: 'response_time_ms', operator: 'Less Than', expected: '400' },
    ],
  },
  {
    id: 'TC-1003',
    name: 'OAuth2 Token Payload Contains Access Token',
    description: 'Validates token response body includes access_token and token_type Bearer.',
    apiEndpoint: 'https://auth.apiguardian-demo.internal/oauth2/token',
    apiName: 'Issue OAuth2 Access Token',
    method: 'POST',
    testType: 'JSON Field Validation',
    priority: 'Critical',
    expectedStatusCode: 200,
    expectedResponseTimeMs: 300,
    requestBody: JSON.stringify({ grant_type: 'client_credentials' }, null, 2),
    enabled: true,
    lastExecution: '2026-12-24T04:32:00Z',
    result: 'Passed',
    environment: 'Production',
    assertions: [
      { id: 'as-6', field: 'body.access_token', operator: 'Exists', expected: '' },
      { id: 'as-7', field: 'body.token_type', operator: 'Equals', expected: 'Bearer' },
    ],
  },
  {
    id: 'TC-1004',
    name: 'KYC Document Verification Created Status',
    description:
      'Verifies onboarding document submission returns 201 Created with verification ID.',
    apiEndpoint: 'https://api.apiguardian-demo.internal/v2/accounts/verify-kyc',
    apiName: 'Verify Customer KYC Document',
    method: 'POST',
    testType: 'Response Body Validation',
    priority: 'High',
    expectedStatusCode: 201,
    expectedResponseTimeMs: 600,
    requestBody: JSON.stringify({ customerId: 'CUS-88210', documentType: 'PASSPORT' }, null, 2),
    enabled: true,
    lastExecution: '2026-12-24T04:20:00Z',
    result: 'Passed',
    environment: 'Staging',
    assertions: [
      { id: 'as-8', field: 'status_code', operator: 'Equals', expected: '201' },
      { id: 'as-9', field: 'body.status', operator: 'Contains', expected: 'ACCEPTED' },
    ],
  },
  {
    id: 'TC-1005',
    name: 'Webhook Update Returns JSON Content-Type',
    description: 'Checks response headers include application/json content-type and cache-control.',
    apiEndpoint: 'https://api.apiguardian-demo.internal/v1/webhooks/{webhookId}',
    apiName: 'Update Webhook Subscription',
    method: 'PUT',
    testType: 'Header Validation',
    priority: 'Medium',
    expectedStatusCode: 200,
    expectedResponseTimeMs: 500,
    requestBody: JSON.stringify({ active: true, events: ['payment.captured'] }, null, 2),
    enabled: true,
    lastExecution: '2026-12-24T04:10:00Z',
    result: 'Passed',
    environment: 'Production',
    assertions: [
      {
        id: 'as-10',
        field: 'headers.content-type',
        operator: 'Contains',
        expected: 'application/json',
      },
    ],
  },
  {
    id: 'TC-1006',
    name: 'Refund Endpoint Handles Partial Amounts',
    description: 'Verifies partial refund calculation returns updated remaining balance.',
    apiEndpoint: 'https://api.apiguardian-demo.internal/v2/payments/refunds',
    apiName: 'Process Order Refund',
    method: 'POST',
    testType: 'JSON Field Validation',
    priority: 'High',
    expectedStatusCode: 200,
    expectedResponseTimeMs: 550,
    requestBody: JSON.stringify({ paymentId: 'PAY-4490', amount: 45.0 }, null, 2),
    enabled: true,
    lastExecution: '2026-12-24T03:58:00Z',
    result: 'Failed',
    environment: 'Staging',
    assertions: [
      { id: 'as-11', field: 'status_code', operator: 'Equals', expected: '200' },
      { id: 'as-12', field: 'body.refundStatus', operator: 'Equals', expected: 'COMPLETED' },
    ],
  },
  {
    id: 'TC-1007',
    name: 'Delete Expired Session Returns 204',
    description:
      'Confirms revoking an expired session succeeds with empty 204 No Content response.',
    apiEndpoint: 'https://auth.apiguardian-demo.internal/v1/sessions/{sessionId}',
    apiName: 'Delete Expired API Session',
    method: 'DELETE',
    testType: 'Status Code Validation',
    priority: 'Medium',
    expectedStatusCode: 204,
    expectedResponseTimeMs: 200,
    requestBody: '',
    enabled: true,
    lastExecution: '2026-12-24T03:45:00Z',
    result: 'Passed',
    environment: 'Production',
    assertions: [{ id: 'as-13', field: 'status_code', operator: 'Equals', expected: '204' }],
  },
  {
    id: 'TC-1008',
    name: 'Patch Notification Preferences Schema',
    description: 'Validates partial preference update preserves unspecified channel settings.',
    apiEndpoint: 'https://api.apiguardian-demo.internal/v1/users/{userId}/preferences',
    apiName: 'Patch User Notification Preferences',
    method: 'PATCH',
    testType: 'Response Body Validation',
    priority: 'Low',
    expectedStatusCode: 200,
    expectedResponseTimeMs: 350,
    requestBody: JSON.stringify({ emailAlerts: true }, null, 2),
    enabled: false,
    lastExecution: null,
    result: 'Pending',
    environment: 'Testing',
    assertions: [{ id: 'as-14', field: 'body.emailAlerts', operator: 'Equals', expected: 'true' }],
  },
  {
    id: 'TC-1009',
    name: 'FX Reference Rates Freshness Check',
    description: 'Validates exchange rate response includes current timestamp and positive rate.',
    apiEndpoint: 'https://api.apiguardian-demo.internal/v1/fx/rates',
    apiName: 'Get FX Reference Exchange Rates',
    method: 'GET',
    testType: 'JSON Field Validation',
    priority: 'High',
    expectedStatusCode: 200,
    expectedResponseTimeMs: 300,
    requestBody: '',
    enabled: true,
    lastExecution: null,
    result: 'Pending',
    environment: 'Production',
    assertions: [
      { id: 'as-15', field: 'body.rate', operator: 'Greater Than', expected: '0' },
      { id: 'as-16', field: 'body.error', operator: 'Does Not Exist', expected: '' },
    ],
  },
];

export const INITIAL_TEST_SUITES = [
  {
    id: 'SUITE-01',
    name: 'Payment Gateway Contract Suite',
    description: 'Critical regression checks covering payment capture, refunds, and SLA latency.',
    project: 'Payments & Checkout',
    environment: 'Production',
    testCaseIds: ['TC-1002', 'TC-1006'],
    lastRunAt: '2026-12-24T04:36:00Z',
    lastResult: 'Failed',
  },
  {
    id: 'SUITE-02',
    name: 'Core Banking Daily Health',
    description: 'Automated morning verification for account balance, KYC, and FX rates.',
    project: 'Core Banking',
    environment: 'Production',
    testCaseIds: ['TC-1001', 'TC-1004', 'TC-1009'],
    lastRunAt: '2026-12-24T04:40:00Z',
    lastResult: 'Passed',
  },
  {
    id: 'SUITE-03',
    name: 'Identity & Security Regression',
    description: 'Token issuance, session revocation, and webhook header contract checks.',
    project: 'Identity & Access',
    environment: 'Staging',
    testCaseIds: ['TC-1003', 'TC-1005', 'TC-1007'],
    lastRunAt: '2026-12-24T04:32:00Z',
    lastResult: 'Passed',
  },
];

export const EXECUTION_TREND_DATA = [
  { label: 'Mon', passed: 42, failed: 3 },
  { label: 'Tue', passed: 46, failed: 2 },
  { label: 'Wed', passed: 48, failed: 4 },
  { label: 'Thu', passed: 52, failed: 1 },
  { label: 'Fri', passed: 49, failed: 5 },
  { label: 'Sat', passed: 38, failed: 1 },
  { label: 'Sun', passed: 44, failed: 2 },
];

export const INITIAL_EXECUTION_HISTORY = [
  {
    id: 'EXE-9041',
    testCaseId: 'TC-1001',
    testName: 'Verify Account Balance Returns 200 OK',
    suiteName: 'Core Banking Daily Health',
    apiEndpoint: 'https://api.apiguardian-demo.internal/v2/accounts/{accountId}/balance',
    environment: 'Production',
    startedAt: '2026-12-24T04:40:00Z',
    durationMs: 118,
    result: 'Passed',
    simulated: true,
    errorDetails: null,
    assertionResults: [
      { field: 'status_code', operator: 'Equals', expected: '200', actual: '200', passed: true },
      {
        field: 'body.currency',
        operator: 'Exists',
        expected: 'present',
        actual: 'USD',
        passed: true,
      },
      {
        field: 'response_time_ms',
        operator: 'Less Than',
        expected: '250',
        actual: '118',
        passed: true,
      },
    ],
  },
  {
    id: 'EXE-9040',
    testCaseId: 'TC-1002',
    testName: 'Capture Payment Latency Under SLA',
    suiteName: 'Payment Gateway Contract Suite',
    apiEndpoint: 'https://api.apiguardian-demo.internal/v3/payments/capture',
    environment: 'Production',
    startedAt: '2026-12-24T04:36:00Z',
    durationMs: 642,
    result: 'Failed',
    simulated: true,
    errorDetails:
      'Simulated assertion failure: response_time_ms (642 ms) exceeded threshold (400 ms).',
    assertionResults: [
      { field: 'status_code', operator: 'Equals', expected: '200', actual: '200', passed: true },
      {
        field: 'response_time_ms',
        operator: 'Less Than',
        expected: '400',
        actual: '642',
        passed: false,
      },
    ],
  },
  {
    id: 'EXE-9039',
    testCaseId: 'TC-1003',
    testName: 'OAuth2 Token Payload Contains Access Token',
    suiteName: 'Identity & Security Regression',
    apiEndpoint: 'https://auth.apiguardian-demo.internal/oauth2/token',
    environment: 'Production',
    startedAt: '2026-12-24T04:32:00Z',
    durationMs: 146,
    result: 'Passed',
    simulated: true,
    errorDetails: null,
    assertionResults: [
      {
        field: 'body.access_token',
        operator: 'Exists',
        expected: 'present',
        actual: 'eyJ...mock',
        passed: true,
      },
      {
        field: 'body.token_type',
        operator: 'Equals',
        expected: 'Bearer',
        actual: 'Bearer',
        passed: true,
      },
    ],
  },
  {
    id: 'EXE-9038',
    testCaseId: 'TC-1006',
    testName: 'Refund Endpoint Handles Partial Amounts',
    suiteName: 'Payment Gateway Contract Suite',
    apiEndpoint: 'https://api.apiguardian-demo.internal/v2/payments/refunds',
    environment: 'Staging',
    startedAt: '2026-12-24T03:58:00Z',
    durationMs: 785,
    result: 'Failed',
    simulated: true,
    errorDetails:
      'Simulated assertion failure: expected body.refundStatus to equal COMPLETED, received PENDING_REVIEW.',
    assertionResults: [
      { field: 'status_code', operator: 'Equals', expected: '200', actual: '200', passed: true },
      {
        field: 'body.refundStatus',
        operator: 'Equals',
        expected: 'COMPLETED',
        actual: 'PENDING_REVIEW',
        passed: false,
      },
    ],
  },
  {
    id: 'EXE-9037',
    testCaseId: 'TC-1004',
    testName: 'KYC Document Verification Created Status',
    suiteName: 'Core Banking Daily Health',
    apiEndpoint: 'https://api.apiguardian-demo.internal/v2/accounts/verify-kyc',
    environment: 'Staging',
    startedAt: '2026-12-24T04:20:00Z',
    durationMs: 224,
    result: 'Passed',
    simulated: true,
    errorDetails: null,
    assertionResults: [
      { field: 'status_code', operator: 'Equals', expected: '201', actual: '201', passed: true },
      {
        field: 'body.status',
        operator: 'Contains',
        expected: 'ACCEPTED',
        actual: 'ACCEPTED_VERIFIED',
        passed: true,
      },
    ],
  },
  {
    id: 'EXE-9036',
    testCaseId: 'TC-1005',
    testName: 'Webhook Update Returns JSON Content-Type',
    suiteName: 'Identity & Security Regression',
    apiEndpoint: 'https://api.apiguardian-demo.internal/v1/webhooks/{webhookId}',
    environment: 'Production',
    startedAt: '2026-12-24T04:10:00Z',
    durationMs: 162,
    result: 'Passed',
    simulated: true,
    errorDetails: null,
    assertionResults: [
      {
        field: 'headers.content-type',
        operator: 'Contains',
        expected: 'application/json',
        actual: 'application/json; charset=utf-8',
        passed: true,
      },
    ],
  },
];

export const RECENT_TEST_ACTIVITY = [
  {
    id: 'tact-1',
    type: 'passed',
    title: 'Core Banking Daily Health passed',
    detail: '3/3 mock checks passed in Production · 488 ms total',
    time: '4m ago',
  },
  {
    id: 'tact-2',
    type: 'failed',
    title: 'TC-1002 exceeded latency threshold',
    detail: 'Simulated response time 642 ms > 400 ms SLA target',
    time: '12m ago',
  },
  {
    id: 'tact-3',
    type: 'passed',
    title: 'Identity & Security Regression completed',
    detail: 'All OAuth2 & header assertions passed on Staging',
    time: '26m ago',
  },
  {
    id: 'tact-4',
    type: 'failed',
    title: 'TC-1006 assertion mismatch detected',
    detail: 'Expected COMPLETED, received PENDING_REVIEW',
    time: '49m ago',
  },
];

/**
 * Controlled deterministic mock test runner.
 * Returns clearly marked simulated assertion results.
 */
export function simulateTestExecution(testCase, suiteName = 'Standalone Run') {
  const shouldFail =
    testCase.id === 'TC-1002' ||
    testCase.id === 'TC-1006' ||
    (testCase.expectedResponseTimeMs && testCase.expectedResponseTimeMs < 100);

  const durationMs = shouldFail
    ? Math.max(testCase.expectedResponseTimeMs + 180, 620)
    : Math.max(Math.min(testCase.expectedResponseTimeMs - 60, 195), 84);

  const assertions =
    testCase.assertions?.length > 0
      ? testCase.assertions
      : [
          {
            id: 'default-status',
            field: 'status_code',
            operator: 'Equals',
            expected: String(testCase.expectedStatusCode ?? 200),
          },
        ];

  const assertionResults = assertions.map((a, idx) => {
    const failThis = shouldFail && idx === assertions.length - 1;
    let actual = a.expected || 'present';
    if (a.field === 'status_code') {
      actual = failThis ? '500' : String(testCase.expectedStatusCode ?? 200);
    } else if (a.field === 'response_time_ms') {
      actual = String(durationMs);
    } else if (failThis) {
      actual = 'MOCK_MISMATCH_VALUE';
    } else if (a.operator === 'Exists') {
      actual = 'mock_present_value';
    } else if (a.operator === 'Does Not Exist') {
      actual = 'undefined';
    }

    return {
      field: a.field,
      operator: a.operator,
      expected: a.expected || (a.operator === 'Exists' ? 'present' : 'absent'),
      actual,
      passed: !failThis,
    };
  });

  const passed = assertionResults.every((r) => r.passed);

  return {
    id: `EXE-${Math.floor(1000 + Math.random() * 9000)}`,
    testCaseId: testCase.id,
    testName: testCase.name,
    suiteName,
    apiEndpoint: testCase.apiEndpoint,
    environment: testCase.environment || 'Production',
    startedAt: new Date().toISOString(),
    durationMs,
    result: passed ? 'Passed' : 'Failed',
    simulated: true,
    errorDetails: passed
      ? null
      : 'MOCK EXECUTION: One or more configured assertions did not match the simulated response.',
    assertionResults,
  };
}
