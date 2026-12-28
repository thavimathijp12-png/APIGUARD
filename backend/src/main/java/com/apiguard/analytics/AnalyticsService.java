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
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    private static final DateTimeFormatter HOUR_FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:00").withZone(ZoneOffset.UTC);

    private final ApiEndpointRepository endpointRepository;
    private final MonitoringConfigRepository configRepository;
    private final MonitoringResultRepository resultRepository;
    private final IncidentRepository incidentRepository;
    private final ApiTestCaseRepository testCaseRepository;
    private final TestSuiteRepository testSuiteRepository;
    private final TestExecutionRepository testExecutionRepository;
    private final WorkspaceAccessService accessService;

    public AnalyticsService(ApiEndpointRepository endpointRepository,
                            MonitoringConfigRepository configRepository,
                            MonitoringResultRepository resultRepository,
                            IncidentRepository incidentRepository,
                            ApiTestCaseRepository testCaseRepository,
                            TestSuiteRepository testSuiteRepository,
                            TestExecutionRepository testExecutionRepository,
                            WorkspaceAccessService accessService) {
        this.endpointRepository = endpointRepository;
        this.configRepository = configRepository;
        this.resultRepository = resultRepository;
        this.incidentRepository = incidentRepository;
        this.testCaseRepository = testCaseRepository;
        this.testSuiteRepository = testSuiteRepository;
        this.testExecutionRepository = testExecutionRepository;
        this.accessService = accessService;
    }

    @Transactional(readOnly = true)
    public AnalyticsDtos.DashboardOverviewResponse getDashboardOverview(String workspaceId, String period, UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        Duration window = parseWindow(period);
        Instant since = Instant.now().minus(window);

        List<MonitoringResult> results = resultRepository.findByWorkspaceIdAndCheckedAtAfterOrderByCheckedAtAsc(workspaceId, since);
        List<Long> latencies = extractLatencies(results);
        long okCount = results.stream().filter(MonitoringResult::isSuccess).count();

        long totalTests = testExecutionRepository.countByWorkspaceId(workspaceId);
        long passedTests = testExecutionRepository.countByWorkspaceIdAndStatus(workspaceId, "PASSED");

        return new AnalyticsDtos.DashboardOverviewResponse(
                endpointRepository.countByWorkspaceId(workspaceId),
                configRepository.countByWorkspaceIdAndEnabledTrueAndPausedFalse(workspaceId),
                configRepository.countByWorkspaceIdAndLastStatus(workspaceId, "HEALTHY"),
                configRepository.countByWorkspaceIdAndLastStatus(workspaceId, "DOWN"),
                incidentRepository.countByWorkspaceIdAndStatusNot(workspaceId, IncidentStatus.Resolved.name()),
                incidentRepository.countByWorkspaceIdAndSeverityIgnoreCaseAndStatusNot(workspaceId, "Critical", IncidentStatus.Resolved.name()),
                testCaseRepository.countByWorkspaceId(workspaceId),
                testSuiteRepository.countByWorkspaceId(workspaceId),
                results.size(),
                AnalyticsCalculator.average(latencies),
                AnalyticsCalculator.rate(okCount, results.size()),
                AnalyticsCalculator.rate(passedTests, totalTests),
                normalizePeriod(period)
        );
    }

    @Transactional(readOnly = true)
    public AnalyticsDtos.AnalyticsOverviewResponse getAnalyticsOverview(String workspaceId, String period, UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        Duration window = parseWindow(period);
        Instant since = Instant.now().minus(window);

        List<MonitoringResult> results = resultRepository.findByWorkspaceIdAndCheckedAtAfterOrderByCheckedAtAsc(workspaceId, since);
        List<Long> latencies = extractLatencies(results);
        long okCount = results.stream().filter(MonitoringResult::isSuccess).count();
        long errCount = results.size() - okCount;
        double minutes = Math.max(1.0, window.toMinutes());

        List<AnalyticsDtos.EndpointPerformanceRow> comparisons = buildEndpointRows(workspaceId, results);
        List<String> insights = deriveInsights(results, latencies, comparisons);

        return new AnalyticsDtos.AnalyticsOverviewResponse(
                results.size(),
                AnalyticsCalculator.average(latencies),
                AnalyticsCalculator.min(latencies),
                AnalyticsCalculator.max(latencies),
                AnalyticsCalculator.percentile(latencies, 95),
                AnalyticsCalculator.percentile(latencies, 99),
                AnalyticsCalculator.rate(okCount, results.size()),
                AnalyticsCalculator.rate(errCount, results.size()),
                AnalyticsCalculator.round2(results.size() / minutes),
                comparisons,
                insights,
                normalizePeriod(period)
        );
    }

    @Transactional(readOnly = true)
    public List<AnalyticsDtos.TimeSeriesPoint> getLatencyTrends(String workspaceId, String period, UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        Instant since = Instant.now().minus(parseWindow(period));
        List<MonitoringResult> results = resultRepository.findByWorkspaceIdAndCheckedAtAfterOrderByCheckedAtAsc(workspaceId, since);

        Map<String, List<MonitoringResult>> buckets = new LinkedHashMap<>();
        for (MonitoringResult r : results) {
            String key = HOUR_FMT.format(r.getCheckedAt().truncatedTo(ChronoUnit.HOURS));
            buckets.computeIfAbsent(key, k -> new ArrayList<>()).add(r);
        }

        List<AnalyticsDtos.TimeSeriesPoint> points = new ArrayList<>();
        for (Map.Entry<String, List<MonitoringResult>> entry : buckets.entrySet()) {
            List<Long> lat = extractLatencies(entry.getValue());
            long errors = entry.getValue().stream().filter(r -> !r.isSuccess()).count();
            Instant ts = entry.getValue().get(0).getCheckedAt().truncatedTo(ChronoUnit.HOURS);
            points.add(new AnalyticsDtos.TimeSeriesPoint(
                    entry.getKey(), ts,
                    AnalyticsCalculator.average(lat),
                    AnalyticsCalculator.percentile(lat, 95),
                    entry.getValue().size(),
                    errors
            ));
        }
        return points;
    }

    @Transactional(readOnly = true)
    public List<AnalyticsDtos.ThroughputPoint> getThroughput(String workspaceId, String period, UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        Instant since = Instant.now().minus(parseWindow(period));
        List<MonitoringResult> results = resultRepository.findByWorkspaceIdAndCheckedAtAfterOrderByCheckedAtAsc(workspaceId, since);

        Map<String, List<MonitoringResult>> buckets = new LinkedHashMap<>();
        for (MonitoringResult r : results) {
            String key = HOUR_FMT.format(r.getCheckedAt().truncatedTo(ChronoUnit.HOURS));
            buckets.computeIfAbsent(key, k -> new ArrayList<>()).add(r);
        }

        List<AnalyticsDtos.ThroughputPoint> points = new ArrayList<>();
        for (Map.Entry<String, List<MonitoringResult>> entry : buckets.entrySet()) {
            long total = entry.getValue().size();
            long ok = entry.getValue().stream().filter(MonitoringResult::isSuccess).count();
            points.add(new AnalyticsDtos.ThroughputPoint(
                    entry.getKey(), total, ok, total - ok, AnalyticsCalculator.round2(total / 60.0)
            ));
        }
        return points;
    }

    @Transactional(readOnly = true)
    public AnalyticsDtos.ErrorBreakdownResponse getErrorBreakdown(String workspaceId, String period, UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        Instant since = Instant.now().minus(parseWindow(period));
        List<MonitoringResult> results = resultRepository.findByWorkspaceIdAndCheckedAtAfterOrderByCheckedAtAsc(workspaceId, since);

        long status4xx = 0;
        long status5xx = 0;
        long networkErrors = 0;
        long totalErrors = 0;

        for (MonitoringResult r : results) {
            if (!r.isSuccess()) {
                totalErrors++;
                Integer code = r.getStatusCode();
                if (code == null || code <= 0) {
                    networkErrors++;
                } else if (code >= 400 && code < 500) {
                    status4xx++;
                } else if (code >= 500) {
                    status5xx++;
                }
            }
        }

        List<AnalyticsDtos.EndpointPerformanceRow> failing = buildEndpointRows(workspaceId, results).stream()
                .filter(row -> row.errorRate() > 0)
                .sorted(Comparator.comparingDouble(AnalyticsDtos.EndpointPerformanceRow::errorRate).reversed())
                .limit(10)
                .toList();

        return new AnalyticsDtos.ErrorBreakdownResponse(
                results.size(), totalErrors, AnalyticsCalculator.rate(totalErrors, results.size()),
                status4xx, status5xx, networkErrors, failing
        );
    }

    @Transactional(readOnly = true)
    public List<MonitoringResult> getRecentMonitoringActivity(String workspaceId, UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        return resultRepository.findTop30ByWorkspaceIdOrderByCheckedAtDesc(workspaceId);
    }

    private List<AnalyticsDtos.EndpointPerformanceRow> buildEndpointRows(String workspaceId, List<MonitoringResult> results) {
        Map<String, ApiEndpoint> endpointsById = endpointRepository.findByWorkspaceId(workspaceId).stream()
                .collect(Collectors.toMap(ApiEndpoint::getId, ep -> ep, (a, b) -> a));

        Map<String, List<MonitoringResult>> byEndpoint = results.stream()
                .collect(Collectors.groupingBy(MonitoringResult::getApiEndpointId));

        List<AnalyticsDtos.EndpointPerformanceRow> rows = new ArrayList<>();
        for (Map.Entry<String, List<MonitoringResult>> entry : byEndpoint.entrySet()) {
            String epId = entry.getKey();
            List<MonitoringResult> group = entry.getValue();
            List<Long> lat = extractLatencies(group);
            long ok = group.stream().filter(MonitoringResult::isSuccess).count();
            long err = group.size() - ok;
            ApiEndpoint ep = endpointsById.get(epId);

            rows.add(new AnalyticsDtos.EndpointPerformanceRow(
                    epId,
                    ep != null ? ep.getName() : "(deleted)",
                    ep != null ? ep.getMethod() : null,
                    group.size(),
                    AnalyticsCalculator.average(lat),
                    AnalyticsCalculator.min(lat),
                    AnalyticsCalculator.max(lat),
                    AnalyticsCalculator.percentile(lat, 95),
                    AnalyticsCalculator.percentile(lat, 99),
                    AnalyticsCalculator.rate(ok, group.size()),
                    AnalyticsCalculator.rate(err, group.size())
            ));
        }
        rows.sort(Comparator.comparingDouble(AnalyticsDtos.EndpointPerformanceRow::p95ResponseTimeMs).reversed());
        return rows;
    }

    private List<String> deriveInsights(List<MonitoringResult> results,
                                        List<Long> latencies,
                                        List<AnalyticsDtos.EndpointPerformanceRow> rows) {
        List<String> insights = new ArrayList<>();
        if (results.isEmpty()) {
            insights.add("No monitoring data recorded for the selected time period yet. Configure monitoring to start collecting live metrics.");
            return insights;
        }
        double p95 = AnalyticsCalculator.percentile(latencies, 95);
        if (p95 > 1000) {
            insights.add("Overall P95 latency is elevated at " + p95 + " ms.");
        }
        rows.stream()
                .filter(r -> r.errorRate() >= 5.0)
                .findFirst()
                .ifPresent(r -> insights.add(r.name() + " has a " + r.errorRate() + "% error rate across " + r.checkCount() + " checks."));
        if (insights.isEmpty()) {
            insights.add("All monitored endpoints are operating within normal latency and error thresholds.");
        }
        return insights;
    }

    private List<Long> extractLatencies(List<MonitoringResult> results) {
        return results.stream()
                .map(MonitoringResult::getResponseTimeMs)
                .filter(v -> v != null && v >= 0)
                .toList();
    }

    private Duration parseWindow(String period) {
        if (period == null || period.isBlank()) return Duration.ofHours(24);
        return switch (period.trim().toLowerCase()) {
            case "1h" -> Duration.ofHours(1);
            case "6h" -> Duration.ofHours(6);
            case "7d" -> Duration.ofDays(7);
            case "30d" -> Duration.ofDays(30);
            default -> Duration.ofHours(24);
        };
    }

    private String normalizePeriod(String period) {
        if (period == null || period.isBlank()) return "24h";
        return switch (period.trim().toLowerCase()) {
            case "1h", "6h", "24h", "7d", "30d" -> period.trim().toLowerCase();
            default -> "24h";
        };
    }
}
