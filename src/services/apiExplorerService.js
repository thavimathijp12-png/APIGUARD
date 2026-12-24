import apiClient from './apiClient';

/**
 * API Explorer service stub for future Spring Boot backend execution.
 *
 * SECURITY NOTE:
 * Do NOT send arbitrary user-supplied URLs directly from the browser.
 * When backend integration is enabled, executeRequest should delegate to a
 * Spring Boot proxy endpoint that enforces URL allowlisting, private-network
 * blocking (SSRF protection), redirect restrictions, and safe timeout limits.
 *
 * Do NOT log credentials, tokens, or Authorization headers anywhere here.
 */
export const apiExplorerService = {
  executeRequest: (requestPayload) =>
    apiClient.post('/explorer/execute', requestPayload),
  listCollections: () => apiClient.get('/explorer/collections'),
  createCollection: (payload) => apiClient.post('/explorer/collections', payload),
  renameCollection: (id, payload) =>
    apiClient.patch(`/explorer/collections/${id}`, payload),
  deleteCollection: (id) => apiClient.delete(`/explorer/collections/${id}`),
  saveRequest: (collectionId, payload) =>
    apiClient.post(`/explorer/collections/${collectionId}/requests`, payload),
  listHistory: (params) => apiClient.get('/explorer/history', { params }),
  clearHistory: () => apiClient.delete('/explorer/history'),
};

export default apiExplorerService;
