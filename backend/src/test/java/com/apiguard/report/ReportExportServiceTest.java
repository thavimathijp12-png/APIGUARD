package com.apiguard.report;

import com.apiguard.analytics.AnalyticsDtos;
import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ReportExportServiceTest {

    private final ReportExportService exportService = new ReportExportService();

    @Test
    void neutralizesCsvFormulaInjection() {
        assertEquals("'=cmd|'/C calc'!A0", ReportExportService.sanitizeCsvCell("=cmd|'/C calc'!A0"));
        assertEquals("'+SUM(A1:A2)", ReportExportService.sanitizeCsvCell("+SUM(A1:A2)"));
        assertEquals("Payments API", ReportExportService.sanitizeCsvCell("Payments API"));
    }

    @Test
    void generatesValidCsvAndPdfBytes() {
        AnalyticsDtos.EndpointPerformanceRow row = new AnalyticsDtos.EndpointPerformanceRow(
                "api-1", "=Malicious", "GET", 10, 120.5, 80, 200, 190.0, 198.0, 90.0, 10.0
        );
        AnalyticsDtos.AnalyticsOverviewResponse overview = new AnalyticsDtos.AnalyticsOverviewResponse(
                10, 120.5, 80, 200, 190.0, 198.0, 90.0, 10.0, 0.5,
                List.of(row), List.of("Sample insight"), "24h"
        );

        byte[] csv = exportService.exportCsv("Perf Report", overview);
        String csvText = new String(csv, StandardCharsets.UTF_8);
        assertTrue(csvText.contains("API Name"));
        assertTrue(csvText.contains("'=Malicious"));
        assertFalse(csvText.contains(",=Malicious"));

        byte[] pdf = exportService.exportPdf("Perf Report", "24h", overview);
        assertTrue(pdf.length > 100);
        assertEquals("%PDF", new String(pdf, 0, 4, StandardCharsets.US_ASCII));
    }
}
