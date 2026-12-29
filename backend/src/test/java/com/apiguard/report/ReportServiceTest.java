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
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ReportServiceTest {

    @Mock private GeneratedReportRepository reportRepository;
    @Mock private AnalyticsService analyticsService;
    @Mock private TestExecutionRepository testExecutionRepository;
    @Mock private ReportExportService exportService;
    @Mock private WorkspaceAccessService accessService;
    @Mock private AuditService auditService;

    private ReportService service;
    private UserPrincipal user;

    @BeforeEach
    void setUp() {
        service = new ReportService(reportRepository, analyticsService, testExecutionRepository,
                exportService, accessService, auditService, new JsonUtils(new ObjectMapper()));
        user = new UserPrincipal("u-1", "Dev", "dev@apiguardian-demo.internal", "hash", "DEVELOPER", true);
    }

    private AnalyticsDtos.DashboardOverviewResponse dash() {
        return new AnalyticsDtos.DashboardOverviewResponse(5, 4, 3, 1, 2, 1, 10, 2, 100, 120.5, 98.5, 90.0, "24h");
    }

    private AnalyticsDtos.AnalyticsOverviewResponse perf() {
        return new AnalyticsDtos.AnalyticsOverviewResponse(100, 120.5, 30, 500, 250.0, 420.0, 98.5, 1.5, 4.2,
                List.of(), List.of("All monitored endpoints healthy"), "24h");
    }

    @Test
    void getSummaryAggregatesRepositoryAndAnalyticsMetrics() {
        when(analyticsService.getDashboardOverview("ws-1", "24h", user)).thenReturn(dash());
        when(analyticsService.getAnalyticsOverview("ws-1", "24h", user)).thenReturn(perf());
        when(reportRepository.countByWorkspaceId("ws-1")).thenReturn(7L);
        when(testExecutionRepository.countByWorkspaceId("ws-1")).thenReturn(42L);

        ReportDtos.ReportSummaryResponse res = service.getSummary("ws-1", "24h", user);

        assertEquals(7L, res.totalReports());
        assertEquals(5L, res.totalApis());
        assertEquals(42L, res.totalTestExecutions());
        assertEquals(2L, res.openIncidents());
        assertEquals(98.5, res.uptimePercentage());
        assertEquals(120.5, res.averageResponseTimeMs());
        assertEquals(250.0, res.p95LatencyMs());
        assertEquals(1.5, res.errorRate());
    }

    @Test
    void generateAppliesDefaultsPersistsSummaryAndAudits() {
        when(analyticsService.getAnalyticsOverview("ws-1", "24h", user)).thenReturn(perf());
        when(analyticsService.getDashboardOverview("ws-1", "24h", user)).thenReturn(dash());
        when(reportRepository.save(any(GeneratedReport.class))).thenAnswer(inv -> {
            GeneratedReport r = inv.getArgument(0);
            r.setId("rep-1");
            return r;
        });

        ReportDtos.ReportResponse res = service.generate(
                "ws-1", new ReportDtos.GenerateReportRequest("  Weekly SLA  ", "summary", "   ", null), user);

        assertEquals("rep-1", res.id());
        assertEquals("Weekly SLA", res.name());
        assertEquals("SUMMARY", res.reportType());
        assertEquals("JSON", res.format());
        assertTrue(res.fileSizeBytes() > 0);
        assertEquals("24h", res.summary().get("period"));
        assertNotNull(res.periodStart());
        assertNotNull(res.periodEnd());
        verify(accessService).requireMember("ws-1", user);
        verify(auditService).recordSimple(eq("ws-1"), eq("u-1"), eq("REPORT_GENERATED"), eq("REPORT"), eq("rep-1"),
                eq(Map.of("type", "SUMMARY", "format", "JSON")));
    }

    @Test
    void listClampsNegativePageAndOversizedPageSize() {
        GeneratedReport r = new GeneratedReport();
        r.setId("rep-1");
        r.setWorkspaceId("ws-1");
        r.setName("SLA");
        r.setReportType("SUMMARY");
        r.setFormat("JSON");
        r.setSummaryJson("{}");
        when(reportRepository.findByWorkspaceIdOrderByCreatedAtDesc(eq("ws-1"), eq(PageRequest.of(0, 100))))
                .thenReturn(new PageImpl<>(List.of(r), PageRequest.of(0, 100), 1));

        PagedResponse<ReportDtos.ReportResponse> res = service.list("ws-1", -2, 500, user);

        assertEquals(100, res.getSize());
        assertEquals(1, res.getContent().size());
    }

    @Test
    void deleteThrowsNotFoundWhenReportMissing() {
        when(reportRepository.findByIdAndWorkspaceId("rep-missing", "ws-1")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> service.delete("ws-1", "rep-missing", user));
        verify(accessService).requireRole("ws-1", user, RoleName.ADMIN, RoleName.TEAM_LEAD, RoleName.DEVELOPER);
    }

    @Test
    void deleteRemovesReportAndRecordsAudit() {
        GeneratedReport r = new GeneratedReport();
        r.setId("rep-1");
        r.setWorkspaceId("ws-1");
        r.setName("Old Report");
        when(reportRepository.findByIdAndWorkspaceId("rep-1", "ws-1")).thenReturn(Optional.of(r));

        service.delete("ws-1", "rep-1", user);

        verify(reportRepository).delete(r);
        verify(auditService).recordSimple(eq("ws-1"), eq("u-1"), eq("REPORT_DELETED"), eq("REPORT"), eq("rep-1"),
                eq(Map.of("name", "Old Report")));
    }

    @Test
    void exportCsvAndPdfDefaultBlankPeriodAndAudit() {
        byte[] csvBytes = "col1,col2\n".getBytes(StandardCharsets.UTF_8);
        byte[] pdfBytes = "%PDF-1.4".getBytes(StandardCharsets.UTF_8);
        when(analyticsService.getAnalyticsOverview("ws-1", "24h", user)).thenReturn(perf());
        when(exportService.exportCsv(anyString(), any())).thenReturn(csvBytes);
        when(exportService.exportPdf(anyString(), eq("24h"), any())).thenReturn(pdfBytes);

        ReportService.ExportPayload csv = service.exportCsv("ws-1", "   ", user);
        assertEquals("apiguard-report-24h.csv", csv.filename());
        assertEquals("text/csv; charset=UTF-8", csv.contentType());
        assertArrayEquals(csvBytes, csv.bytes());

        ReportService.ExportPayload pdf = service.exportPdf("ws-1", null, user);
        assertEquals("apiguard-report-24h.pdf", pdf.filename());
        assertEquals("application/pdf", pdf.contentType());
        assertArrayEquals(pdfBytes, pdf.bytes());

        verify(auditService).recordSimple(eq("ws-1"), eq("u-1"), eq("REPORT_EXPORTED_CSV"), eq("REPORT"), isNull(), eq(Map.of("period", "24h")));
        verify(auditService).recordSimple(eq("ws-1"), eq("u-1"), eq("REPORT_EXPORTED_PDF"), eq("REPORT"), isNull(), eq(Map.of("period", "24h")));
    }
}
