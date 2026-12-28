package com.apiguard.analytics;

import java.time.Instant;
import java.util.List;

public final class AnalyticsDtos {

    private AnalyticsDtos() {
    }

    public record DashboardOverviewResponse(
            long totalApis,
            long monitoredApis,
            long healthyApis,
            long downApis,
            long openIncidents,
            long criticalIncidents,
            long totalTestCases,
            long totalTestSuites,
            long totalChecks,
            double averageResponseTimeMs,
            double uptimePercentage,
            double testPassRate,
            String period
    ) {}

    public record TimeSeriesPoint(
            String bucket,
            Instant timestamp,
            double avgResponseTimeMs,
            double p95ResponseTimeMs,
            long requestCount,
            long errorCount
    ) {}

    public record EndpointPerformanceRow(
            String apiEndpointId,
            String name,
            String method,
            long checkCount,
            double avgResponseTimeMs,
            long minResponseTimeMs,
            long maxResponseTimeMs,
            double p95ResponseTimeMs,
            double p99ResponseTimeMs,
            double successRate,
            double errorRate
    ) {}

    public record AnalyticsOverviewResponse(
            long sampleCount,
            double avgResponseTimeMs,
            long minResponseTimeMs,
            long maxResponseTimeMs,
            double p95LatencyMs,
            double p99LatencyMs,
            double successRate,
            double errorRate,
            double throughputPerMinute,
            List<EndpointPerformanceRow> endpointComparisons,
            List<String> insights,
            String period
    ) {}

    public record ThroughputPoint(
            String bucket,
            long requests,
            long successes,
            long errors,
            double requestsPerMinute
    ) {}

    public record ErrorBreakdownResponse(
            long totalChecks,
            long totalErrors,
            double errorRate,
            long status4xx,
            long status5xx,
            long networkErrors,
            List<EndpointPerformanceRow> topFailingEndpoints
    ) {}
}
