import apiClient from './apiClient';

/**
 * Dashboard service placeholder for future Spring Boot API integration.
 * Endpoints are illustrative relative paths and should be aligned with the
 * backend OpenAPI contract before enabling live requests.
 */
export const dashboardService = {
  getOverview: (params) => apiClient.get('/dashboard/overview', { params }),
  getResponseTrends: (params) => apiClient.get('/dashboard/response-trends', { params }),
  getMonitoringActivity: (params) => apiClient.get('/dashboard/monitoring-activity', { params }),
  getRecentTestExecutions: (params) => apiClient.get('/tests/executions/recent', { params }),
  getRecentIncidents: (params) => apiClient.get('/incidents/recent', { params }),
  getActivityTimeline: (params) => apiClient.get('/activity/recent', { params }),
};

export default dashboardService;
