import axios from 'axios';

/**
 * Centralized Axios client configured for the future Spring Boot backend.
 * Base URL is driven by VITE_API_BASE_URL (see .env.example).
 */
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

/**
 * Request interceptor — attach authentication token or workspace context
 * once the Spring Boot authentication contract is finalized.
 */
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('apiguardian_access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    const activeWorkspaceId = localStorage.getItem('apiguardian_workspace_id');
    if (activeWorkspaceId) {
      config.headers['X-Workspace-Id'] = activeWorkspaceId;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Response interceptor — normalize network/HTTP errors for UI handling.
 * Avoids assuming any custom Spring Boot response wrapper schema.
 */
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status ?? null;
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected network error occurred.';

    return Promise.reject({
      status,
      message,
      raw: error,
    });
  }
);

export default apiClient;
