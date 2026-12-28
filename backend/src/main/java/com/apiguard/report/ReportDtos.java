package com.apiguard.report;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.Map;

public final class ReportDtos {

    private ReportDtos() {
    }

    public record GenerateReportRequest(
            @NotBlank @Size(max = 200) String name,
            @NotBlank @Pattern(regexp = "(?i)^(SUMMARY|MONITORING|INCIDENTS|TESTING|PERFORMANCE)$") String reportType,
            @Pattern(regexp = "(?i)^(JSON|CSV|PDF)$") String format,
            String period // 1h, 24h, 7d, 30d
    ) {}

    public record ReportResponse(
            String id,
            String workspaceId,
            String name,
            String reportType,
            String format,
            Instant periodStart,
            Instant periodEnd,
            Map<String, Object> summary,
            String generatedBy,
            long fileSizeBytes,
            Instant createdAt
    ) {}

    public record ReportSummaryResponse(
            long totalReports,
            long totalApis,
            long totalTestExecutions,
            long openIncidents,
            double uptimePercentage,
            double averageResponseTimeMs,
            double p95LatencyMs,
            double errorRate
    ) {}
}
