package com.apiguard.analytics;

import com.apiguard.endpoint.ApiEndpoint;
import com.apiguard.endpoint.ApiEndpointRepository;
import com.apiguard.incident.IncidentRepository;
import com.apiguard.incident.IncidentStatus;
import com.apiguard.monitoring.MonitoringConfigRepository;
import com.apiguard.monitoring.MonitoringResult;
import com.apiguard.monitoring.MonitoringResultRepository;
import com.apiguard.security.UserPrincipal;
import com.apiguard.testing.ApiTestCaseRepository;
import com.apiguard.testing.TestExecutionRepository;
import com.apiguard.testing.TestSuiteRepository;
import com.apiguard.workspace.WorkspaceAccessService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AnalyticsServiceTest {

    @Mock private ApiEndpointRepository endpointRepository;
    @Mock private MonitoringConfigRepository configRepository;
    @Mock private MonitoringResultRepository resultRepository;
    @Mock private IncidentRepository incidentRepository;
    @Mock private ApiTestCaseRepository testCaseRepository;
    @Mock private TestSuiteRepository testSuiteRepository;
    @Mock private TestExecutionRepository testExecutionRepository;
    @Mock private WorkspaceAccessService accessService;

    private AnalyticsService service;
    private UserPrincipal user;

    @BeforeEach
    void setUp() {
        service = new AnalyticsService(endpointRepository, configRepository, resultRepository,
                incidentRepository, testCaseRepository, testSuiteRepository, testExecutionRepository, accessService);
        user = new UserPrincipal("u-1", "Dev", "dev@apiguardian-demo.internal", "hash", "DEVELOPER", true);
    }

    private MonitoringResult makeResult(String epId, Integer statusCode, Long latencyMs, boolean success, Instant checkedAt) {
        MonitoringResult r = new MonitoringResult();
        r.setApiEndpointId(epId);
        r.setStatusCode(statusCode);
        r.setResponseTimeMs(latencyMs);
        r.setSuccess(success);
        r.setCheckedAt(checkedAt);
        return r;
    }

    @Test
    void getDashboardOverviewAggregatesMetricsAndNormalizesUnknownPeriod() {
        MonitoringResult ok = makeResult("ep-1", 200, 100L, true, Instant.now());
        MonitoringResult fail = makeResult("ep-1", 500, 300L, false, Instant.now());

        when(resultRepository.findByWorkspaceIdAndCheckedAtAfterOrderByCheckedAtAsc(eq("ws-1"), any(Instant.class)))
                .thenReturn(List.of(ok, fail));
        when(endpointRepository.countByWorkspaceId("ws-1")).thenReturn(5L);
        when(configRepository.countByWorkspaceIdAndEnabledTrueAndPausedFalse("ws-1")).thenReturn(4L);
        when(configRepository.countByWorkspaceIdAndLastStatus("ws-1", "HEALTHY")).thenReturn(3L);
        when(configRepository.countByWorkspaceIdAndLastStatus("ws-1", "DOWN")).thenReturn(1L);
        when(incidentRepository.countByWorkspaceIdAndStatusNot("ws-1", IncidentStatus.Resolved.name())).thenReturn(2L);
        when(incidentRepository.countByWorkspaceIdAndSeverityIgnoreCaseAndStatusNot("ws-1", "Critical", IncidentStatus.Resolved.name())).thenReturn(1L);
        when(testCaseRepository.countByWorkspaceId("ws-1")).thenReturn(10L);
        when(testSuiteRepository.countByWorkspaceId("ws-1")).thenReturn(3L);
        when(testExecutionRepository.countByWorkspaceId("ws-1")).thenReturn(4L);
        when(testExecutionRepository.countByWorkspaceIdAndStatus("ws-1", "PASSED")).thenReturn(3L);

        AnalyticsDtos.DashboardOverviewResponse res = service.getDashboardOverview("ws-1", "invalid", user);

        assertEquals(5L, res.totalApis());
        assertEquals(4L, res.monitoredApis());
        assertEquals(3L, res.healthyApis());
        assertEquals(1L, res.downApis());
        assertEquals(2L, res.openIncidents());
        assertEquals(1L, res.criticalIncidents());
        assertEquals(2L, res.totalChecks());
        assertEquals(200.0, res.averageResponseTimeMs());
        assertEquals(50.0, res.uptimePercentage());
        assertEquals(75.0, res.testPassRate());
        assertEquals("24h", res.period());
        verify(accessService).requireMember("ws-1", user);
    }

    @Test
    void getAnalyticsOverviewReturnsEmptyStateInsightWhenNoData() {
        when(resultRepository.findByWorkspaceIdAndCheckedAtAfterOrderByCheckedAtAsc(eq("ws-1"), any(Instant.class)))
                .thenReturn(List.of());
        when(endpointRepository.findByWorkspaceId("ws-1")).thenReturn(List.of());

        AnalyticsDtos.AnalyticsOverviewResponse res = service.getAnalyticsOverview("ws-1", "7d", user);

        assertEquals(0L, res.sampleCount());
        assertEquals(0.0, res.avgResponseTimeMs());
        assertEquals("7d", res.period());
        assertTrue(res.endpointComparisons().isEmpty());
        assertEquals(1, res.insights().size());
        assertTrue(res.insights().get(0).contains("No monitoring data recorded"));
    }

    @Test
    void getAnalyticsOverviewProducesInsightsAndDeletedEndpointFallback() {
        Instant now = Instant.now();
        ApiEndpoint ep1 = new ApiEndpoint();
        ep1.setId("ep-1");
        ep1.setName("Payments API");
        ep1.setMethod("POST");

        MonitoringResult r1 = makeResult("ep-1", 500, 1200L, false, now);
        MonitoringResult r2 = makeResult("ep-deleted", 200, 150L, true, now);

        when(resultRepository.findByWorkspaceIdAndCheckedAtAfterOrderByCheckedAtAsc(eq("ws-1"), any(Instant.class)))
                .thenReturn(List.of(r1, r2));
        when(endpointRepository.findByWorkspaceId("ws-1")).thenReturn(List.of(ep1));

        AnalyticsDtos.AnalyticsOverviewResponse res = service.getAnalyticsOverview("ws-1", "1h", user);

        assertEquals(2L, res.sampleCount());
        assertEquals(150L, res.minResponseTimeMs());
        assertEquals(1200L, res.maxResponseTimeMs());
        assertEquals(50.0, res.errorRate());
        assertEquals("1h", res.period());
        assertEquals(2, res.endpointComparisons().size());
        assertEquals("Payments API", res.endpointComparisons().get(0).name());
        assertEquals("(deleted)", res.endpointComparisons().get(1).name());
        assertTrue(res.insights().stream().anyMatch(i -> i.contains("P95 latency is elevated")));
        assertTrue(res.insights().stream().anyMatch(i -> i.contains("Payments API")));
    }

    @Test
    void getLatencyTrendsAndThroughputGroupByUtcHour() {
        Instant h1a = Instant.parse("2026-12-29T10:15:00Z");
        Instant h1b = Instant.parse("2026-12-29T10:45:00Z");
        Instant h2 = Instant.parse("2026-12-29T11:05:00Z");

        when(resultRepository.findByWorkspaceIdAndCheckedAtAfterOrderByCheckedAtAsc(eq("ws-1"), any(Instant.class)))
                .thenReturn(List.of(
                        makeResult("ep-1", 200, 100L, true, h1a),
                        makeResult("ep-1", 500, 200L, false, h1b),
                        makeResult("ep-1", 200, 50L, true, h2)
                ));

        List<AnalyticsDtos.TimeSeriesPoint> trends = service.getLatencyTrends("ws-1", "24h", user);
        assertEquals(2, trends.size());
        assertEquals("2026-12-29 10:00", trends.get(0).bucket());
        assertEquals(2L, trends.get(0).requestCount());
        assertEquals(1L, trends.get(0).errorCount());
        assertEquals(150.0, trends.get(0).avgResponseTimeMs());

        List<AnalyticsDtos.ThroughputPoint> throughput = service.getThroughput("ws-1", "24h", user);
        assertEquals(2, throughput.size());
        assertEquals(2L, throughput.get(0).requests());
        assertEquals(1L, throughput.get(0).successes());
        assertEquals(1L, throughput.get(0).errors());
    }

    @Test
    void getErrorBreakdownCategorizes4xx5xxAndNetworkErrors() {
        Instant now = Instant.now();
        ApiEndpoint ep1 = new ApiEndpoint();
        ep1.setId("ep-1");
        ep1.setName("Auth API");
        ep1.setMethod("POST");

        when(resultRepository.findByWorkspaceIdAndCheckedAtAfterOrderByCheckedAtAsc(eq("ws-1"), any(Instant.class)))
                .thenReturn(List.of(
                        makeResult("ep-1", 200, 80L, true, now),
                        makeResult("ep-1", 404, 90L, false, now),
                        makeResult("ep-1", 503, 120L, false, now),
                        makeResult("ep-1", null, 0L, false, now)
                ));
        when(endpointRepository.findByWorkspaceId("ws-1")).thenReturn(List.of(ep1));

        AnalyticsDtos.ErrorBreakdownResponse res = service.getErrorBreakdown("ws-1", "30d", user);

        assertEquals(4L, res.totalChecks());
        assertEquals(3L, res.totalErrors());
        assertEquals(75.0, res.errorRate());
        assertEquals(1L, res.status4xx());
        assertEquals(1L, res.status5xx());
        assertEquals(1L, res.networkErrors());
        assertEquals(1, res.topFailingEndpoints().size());
        assertEquals("Auth API", res.topFailingEndpoints().get(0).name());
    }

    @Test
    void getRecentMonitoringActivityRequiresMemberAndDelegates() {
        MonitoringResult r = makeResult("ep-1", 200, 70L, true, Instant.now());
        when(resultRepository.findTop30ByWorkspaceIdOrderByCheckedAtDesc("ws-1")).thenReturn(List.of(r));

        List<MonitoringResult> res = service.getRecentMonitoringActivity("ws-1", user);

        assertEquals(1, res.size());
        verify(accessService).requireMember("ws-1", user);
    }
}
