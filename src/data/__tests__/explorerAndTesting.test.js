import { describe, it, expect } from 'vitest';
import { buildSimulatedResponse } from '../explorerData';
import { ASSERTION_OPERATORS, simulateTestExecution } from '../testingData';

describe('API Explorer mock response & URL scenarios', () => {
  it('returns simulated 200 OK for GET auto scenario', () => {
    const res = buildSimulatedResponse({
      method: 'GET',
      url: 'https://api.apiguardian-demo.internal/v2/accounts',
      environment: 'Production',
      scenario: 'auto',
    });
    expect(res.simulated).toBe(true);
    expect(res.status).toBe(200);
    expect(res.state).toBe('success');
  });

  it('returns simulated 404, 500, network-error, and timeout states', () => {
    const base = {
      method: 'GET',
      url: 'https://api.apiguardian-demo.internal/v2/test',
      environment: 'Staging',
    };
    expect(buildSimulatedResponse({ ...base, scenario: 'client-error' }).status).toBe(404);
    expect(buildSimulatedResponse({ ...base, scenario: 'server-error' }).status).toBe(500);
    expect(buildSimulatedResponse({ ...base, scenario: 'network-error' }).status).toBe(0);
    expect(buildSimulatedResponse({ ...base, scenario: 'timeout' }).status).toBe(504);
  });
});

describe('Test Management assertion operators & mock runner', () => {
  it('supports all 8 assertion operators', () => {
    expect(ASSERTION_OPERATORS).toEqual([
      'Equals',
      'Not Equals',
      'Contains',
      'Does Not Contain',
      'Greater Than',
      'Less Than',
      'Exists',
      'Does Not Exist',
    ]);
  });

  it('evaluates deterministic pass/fail mock execution results', () => {
    const passResult = simulateTestExecution({
      id: 'TC-1001',
      name: 'Balance check',
      apiEndpoint: 'https://api.apiguardian-demo.internal/v2/balance',
      environment: 'Production',
      expectedStatusCode: 200,
      expectedResponseTimeMs: 250,
      assertions: [{ id: 'a1', field: 'status_code', operator: 'Equals', expected: '200' }],
    });
    expect(passResult.simulated).toBe(true);
    expect(passResult.result).toBe('Passed');
    expect(passResult.assertionResults[0].passed).toBe(true);

    const failResult = simulateTestExecution({
      id: 'TC-1002',
      name: 'Capture SLA',
      apiEndpoint: 'https://api.apiguardian-demo.internal/v3/payments/capture',
      environment: 'Production',
      expectedStatusCode: 200,
      expectedResponseTimeMs: 400,
      assertions: [{ id: 'a2', field: 'response_time_ms', operator: 'Less Than', expected: '400' }],
    });
    expect(failResult.result).toBe('Failed');
    expect(failResult.assertionResults[0].passed).toBe(false);
  });
});
