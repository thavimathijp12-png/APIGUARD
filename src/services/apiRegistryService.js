import apiClient from './apiClient';

/**
 * Dedicated API Registry service for future Spring Boot backend integration.
 * Uses the centralized Axios client without assuming backend response wrappers.
 *
 * NOTE: In Phase 2, ApiRegistryPage operates on frontend mock data stored in
 * src/data/registryApis.js. Wire these methods when the Spring Boot endpoints
 * are available.
 */
export const apiRegistryService = {
  list: (params) => apiClient.get('/apis', { params }),
  getById: (id) => apiClient.get(`/apis/${id}`),
  create: (payload) => apiClient.post('/apis', payload),
  update: (id, payload) => apiClient.put(`/apis/${id}`, payload),
  remove: (id) => apiClient.delete(`/apis/${id}`),
  toggleMonitoring: (id, enabled) =>
    apiClient.patch(`/apis/${id}/monitoring`, { monitoringEnabled: enabled }),
  listProjects: () => apiClient.get('/projects'),
  listEnvironments: () => apiClient.get('/environments'),
};

export default apiRegistryService;
