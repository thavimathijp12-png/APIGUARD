package com.apiguard.report;

import com.apiguard.analytics.AnalyticsDtos;
import com.apiguard.analytics.AnalyticsService;
import com.apiguard.audit.AuditService;
import com.apiguard.common.JsonUtils;
import com.apiguard.common.PagedResponse;
import com.apiguard.common.ResourceNotFoundException;
import com.apiguard.security.RoleName;
import com.apiguard.security.UserPrincipal;
import com.apiguard.testing.TestExecutionRepository;
import com.apiguard.workspace.WorkspaceAccessService;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;

@Service
public class ReportService {

    private final GeneratedReportRepository reportRepository;
    private final AnalyticsService analyticsService;
    private final TestExecutionRepository testExecutionRepository;
    private final ReportExportService exportService;
    private final WorkspaceAccessService accessService;
    private final AuditService auditService;
    private final JsonUtils jsonUtils;

    public ReportService(GeneratedReportRepository reportRepository,
                         AnalyticsService analyticsService,
                         TestExecutionRepository testExecutionRepository,
                         ReportExportService exportService,
                         WorkspaceAccessService accessService,
                         AuditService auditService,
                         JsonUtils jsonUtils) {
        this.reportRepository = reportRepository;
        this.analyticsService = analyticsService;
        this.testExecutionRepository = testExecutionRepository;
        this.exportService = exportService;
        this.accessService = accessService;
        this.auditService = auditService;
        this.jsonUtils = jsonUtils;
    }

    @Transactional(readOnly = true)
    public ReportDtos.ReportSummaryResponse getSummary(String workspaceId, String period, UserPrincipal user) {
        AnalyticsDtos.DashboardOverviewResponse dash = analyticsService.getDashboardOverview(workspaceId, period, user);
        AnalyticsDtos.AnalyticsOverviewResponse perf = analyticsService.getAnalyticsOverview(workspaceId, period, user);
        return new ReportDtos.ReportSummaryResponse(
                reportRepository.countByWorkspaceId(workspaceId),
                dash.totalApis(),
                testExecutionRepository.countByWorkspaceId(workspaceId),
                dash.openIncidents(),
                dash.uptimePercentage(),
                perf.avgResponseTimeMs(),
                perf.p95LatencyMs(),
                perf.errorRate()
        );
    }

    @Transactional
    public ReportDtos.ReportResponse generate(String workspaceId, ReportDtos.GenerateReportRequest req, UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        String period = req.period() != null && !req.period().isBlank() ? req.period().trim().toLowerCase(Locale.ROOT) : "24h";
        String format = req.format() != null && !req.format().isBlank() ? req.format().trim().toUpperCase(Locale.ROOT) : "JSON";
        Instant end = Instant.now();
        Instant start = end.minus(parseWindow(period));

        AnalyticsDtos.AnalyticsOverviewResponse perf = analyticsService.getAnalyticsOverview(workspaceId, period, user);
        AnalyticsDtos.DashboardOverviewResponse dash = analyticsService.getDashboardOverview(workspaceId, period, user);

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("period", period);
        summary.put("totalApis", dash.totalApis());
        summary.put("monitoredApis", dash.monitoredApis());
        summary.put("openIncidents", dash.openIncidents());
        summary.put("sampleCount", perf.sampleCount());
        summary.put("avgResponseTimeMs", perf.avgResponseTimeMs());
        summary.put("p95LatencyMs", perf.p95LatencyMs());
        summary.put("p99LatencyMs", perf.p99LatencyMs());
        summary.put("successRate", perf.successRate());
        summary.put("errorRate", perf.errorRate());
        summary.put("insights", perf.insights());

        String summaryJson = jsonUtils.toJson(summary);
        long sizeBytes = summaryJson.getBytes(StandardCharsets.UTF_8).length;

        GeneratedReport report = new GeneratedReport();
        report.setWorkspaceId(workspaceId);
        report.setName(req.name().trim());
        report.setReportType(req.reportType().trim().toUpperCase(Locale.ROOT));
        report.setFormat(format);
        report.setPeriodStart(start);
        report.setPeriodEnd(end);
        report.setSummaryJson(summaryJson);
        report.setGeneratedBy(user.getId());
        report.setFileSizeBytes(sizeBytes);
        GeneratedReport saved = reportRepository.save(report);

        auditService.recordSimple(workspaceId, user.getId(), "REPORT_GENERATED", "REPORT", saved.getId(),
                Map.of("type", saved.getReportType(), "format", saved.getFormat()));
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public PagedResponse<ReportDtos.ReportResponse> list(String workspaceId, int page, int size, UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        int safeSize = Math.min(Math.max(size, 1), 100);
        return PagedResponse.from(
                reportRepository.findByWorkspaceIdOrderByCreatedAtDesc(workspaceId, PageRequest.of(Math.max(page, 0), safeSize))
                        .map(this::toResponse)
        );
    }

    @Transactional
    public void delete(String workspaceId, String reportId, UserPrincipal user) {
        accessService.requireRole(workspaceId, user, RoleName.ADMIN, RoleName.TEAM_LEAD, RoleName.DEVELOPER);
        GeneratedReport report = reportRepository.findByIdAndWorkspaceId(reportId, workspaceId)
                .orElseThrow(() -> new ResourceNotFoundException("Report", reportId));
        reportRepository.delete(report);
        auditService.recordSimple(workspaceId, user.getId(), "REPORT_DELETED", "REPORT", reportId,
                Map.of("name", report.getName()));
    }

    @Transactional(readOnly = true)
    public ExportPayload exportCsv(String workspaceId, String period, UserPrincipal user) {
        String safePeriod = period != null && !period.isBlank() ? period.trim().toLowerCase(Locale.ROOT) : "24h";
        AnalyticsDtos.AnalyticsOverviewResponse perf = analyticsService.getAnalyticsOverview(workspaceId, safePeriod, user);
        byte[] data = exportService.exportCsv("Performance Report (" + safePeriod + ")", perf);
        auditService.recordSimple(workspaceId, user.getId(), "REPORT_EXPORTED_CSV", "REPORT", null, Map.of("period", safePeriod));
        return new ExportPayload("apiguard-report-" + safePeriod + ".csv", "text/csv; charset=UTF-8", data);
    }

    @Transactional(readOnly = true)
    public ExportPayload exportPdf(String workspaceId, String period, UserPrincipal user) {
        String safePeriod = period != null && !period.isBlank() ? period.trim().toLowerCase(Locale.ROOT) : "24h";
        AnalyticsDtos.AnalyticsOverviewResponse perf = analyticsService.getAnalyticsOverview(workspaceId, safePeriod, user);
        byte[] data = exportService.exportPdf("API Quality & Performance Report", safePeriod, perf);
        auditService.recordSimple(workspaceId, user.getId(), "REPORT_EXPORTED_PDF", "REPORT", null, Map.of("period", safePeriod));
        return new ExportPayload("apiguard-report-" + safePeriod + ".pdf", "application/pdf", data);
    }

    private Duration parseWindow(String period) {
        return switch (period) {
            case "1h" -> Duration.ofHours(1);
            case "6h" -> Duration.ofHours(6);
            case "7d" -> Duration.ofDays(7);
            case "30d" -> Duration.ofDays(30);
            default -> Duration.ofHours(24);
        };
    }

    private ReportDtos.ReportResponse toResponse(GeneratedReport r) {
        return new ReportDtos.ReportResponse(
                r.getId(), r.getWorkspaceId(), r.getName(), r.getReportType(), r.getFormat(),
                r.getPeriodStart(), r.getPeriodEnd(), jsonUtils.toObjectMap(r.getSummaryJson()),
                r.getGeneratedBy(), r.getFileSizeBytes(), r.getCreatedAt()
        );
    }

    public record ExportPayload(String filename, String contentType, byte[] bytes) {}
}
