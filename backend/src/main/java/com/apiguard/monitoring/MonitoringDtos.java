package com.apiguard.monitoring;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

import java.time.Instant;

public final class MonitoringDtos {

    private MonitoringDtos() {
    }

    public record UpsertMonitoringConfigRequest(
            @NotBlank String apiEndpointId,
            String interval, // 1m, 5m, 10m, 15m, 30m, 1h
            @Min(1000) @Max(15000) Integer timeoutMs,
            @Min(100) @Max(599) Integer expectedStatus,
            @Min(1) @Max(20) Integer failureThreshold,
            Boolean enabled
    ) {}

    public record MonitoringConfigResponse(
            String id,
            String workspaceId,
            String apiEndpointId,
            String apiName,
            String method,
            String url,
            String intervalCode,
            int intervalSeconds,
            int timeoutMs,
            int expectedStatus,
            int failureThreshold,
            int consecutiveFailures,
            boolean enabled,
            boolean paused,
            String lastStatus,
            Long lastResponseTimeMs,
            double uptimePercentage,
            Instant lastCheckedAt,
            Instant nextRunAt
    ) {}

    public record MonitoringResultResponse(
            String id,
            String workspaceId,
            String monitoringConfigId,
            String apiEndpointId,
            Integer statusCode,
            Long responseTimeMs,
            boolean success,
            String errorMessage,
            Long responseSizeBytes,
            Instant checkedAt
    ) {}

    public record MonitoringScheduleResponse(
            String configId,
            String apiEndpointId,
            String apiName,
            String intervalCode,
            int intervalSeconds,
            boolean active,
            boolean paused,
            Instant lastCheckedAt,
            Instant nextRunAt
    ) {}
}
