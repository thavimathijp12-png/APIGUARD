import apiClient from './apiClient';

/**
 * Test Management service stub for future Spring Boot backend integration.
 * In Phase 4, TestManagementPage executes controlled mock simulations via
 * src/data/testingData.js — no real HTTP calls to arbitrary endpoints occur
 * in the browser.
 */
export const testManagementService = {
  listTestCases: (params) => apiClient.get('/tests/cases', { params }),
  createTestCase: (payload) => apiClient.post('/tests/cases', payload),
  updateTestCase: (id, payload) => apiClient.put(`/tests/cases/${id}`, payload),
  deleteTestCase: (id) => apiClient.delete(`/tests/cases/${id}`),
  listSuites: (params) => apiClient.get('/tests/suites', { params }),
  createSuite: (payload) => apiClient.post('/tests/suites', payload),
  updateSuite: (id, payload) => apiClient.put(`/tests/suites/${id}`, payload),
  deleteSuite: (id) => apiClient.delete(`/tests/suites/${id}`),
  runTestCase: (id, payload) => apiClient.post(`/tests/cases/${id}/run`, payload),
  runSuite: (id, payload) => apiClient.post(`/tests/suites/${id}/run`, payload),
  listExecutions: (params) => apiClient.get('/tests/executions', { params }),
};

export default testManagementService;
