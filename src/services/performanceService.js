import apiClient from './apiClient';
import {
  buildErrorAnalytics,
  buildLatencyTrends,
  buildOverviewForRange,
  buildThroughputSeries,
  ENDPOINT_PERFORMANCE_DATA,
  SIMULATED_PERFORMANCE_INSIGHTS,
} from '@/data/performanceData';

/**
 * Performance Analytics service layer (Phase 7).
 * Returns deterministic mock data during Phase 7 — no direct external browser
 * requests are made. `apiClient` is kept ready for Spring Boot integration.
 */
export const performanceService = {
  client: apiClient,

  async getPerformanceOverview(range = '24h') {
    return buildOverviewForRange(range);
  },

  async getLatencyTrends(range = '24h', apiId = 'ALL') {
    return buildLatencyTrends(range, apiId);
  },

  async getThroughputMetrics(range = '24h', apiId = 'ALL') {
    return buildThroughputSeries(range, apiId);
  },

  async getErrorAnalytics(range = '24h') {
    return buildErrorAnalytics(range);
  },

  async getEndpointPerformance(filters = {}) {
    const {
      search = '',
      apiId = 'ALL',
      method = 'ALL',
      environment = 'ALL',
      status = 'ALL',
    } = filters;

    const q = search.trim().toLowerCase();
    return ENDPOINT_PERFORMANCE_DATA.filter((ep) => {
      if (apiId !== 'ALL' && ep.id !== apiId) return false;
      if (method !== 'ALL' && ep.method !== method) return false;
      if (environment !== 'ALL' && ep.environment !== environment) return false;
      if (status !== 'ALL' && ep.status !== status) return false;
      if (
        q &&
        !ep.name.toLowerCase().includes(q) &&
        !ep.endpoint.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  },

  async getApiComparison(apiIds = [], range = '24h') {
    const chosen = ENDPOINT_PERFORMANCE_DATA.filter((ep) => apiIds.includes(ep.id));
    return {
      range,
      apis: chosen,
    };
  },

  async getPerformanceInsights(range = '24h') {
    return {
      range,
      simulated: true,
      insights: SIMULATED_PERFORMANCE_INSIGHTS,
    };
  },
};

export default performanceService;
