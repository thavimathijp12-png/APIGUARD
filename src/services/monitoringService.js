import apiClient from './apiClient';

/**
 * Monitoring service stub for future Spring Boot backend integration.
 *
 * SECURITY NOTE:
 * Monitoring probes must be executed strictly by the backend scheduler/proxy
 * (never directly from the browser). In Phase 5, MonitoringPage runs controlled
 * mock simulations from src/data/monitoringData.js.
 */
export const monitoringService = {
  listMonitoredApis: (params) => apiClient.get('/monitoring/apis', { params }),
  getDetails: (id) => apiClient.get(`/monitoring/apis/${id}`),
  createConfig: (payload) => apiClient.post('/monitoring/configs', payload),
  updateConfig: (id, payload) => apiClient.put(`/monitoring/configs/${id}`, payload),
  pause: (id) => apiClient.post(`/monitoring/apis/${id}/pause`),
  resume: (id) => apiClient.post(`/monitoring/apis/${id}/resume`),
  listHistory: (params) => apiClient.get('/monitoring/history', { params }),
  getUptimeAnalytics: (params) => apiClient.get('/monitoring/analytics/uptime', { params }),
  listSchedules: (params) => apiClient.get('/monitoring/schedules', { params }),
  createSchedule: (payload) => apiClient.post('/monitoring/schedules', payload),
  updateSchedule: (id, payload) => apiClient.put(`/monitoring/schedules/${id}`, payload),
  deleteSchedule: (id) => apiClient.delete(`/monitoring/schedules/${id}`),
};

export default monitoringService;
