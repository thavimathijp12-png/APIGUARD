package com.apiguard.endpoint;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.Map;

public final class EndpointDtos {

    private EndpointDtos() {
    }

    public record CreateApiEndpointRequest(
            @NotBlank @Size(max = 150) String name,
            @Size(max = 1000) String description,
            @NotBlank @Pattern(regexp = "(?i)^(GET|POST|PUT|PATCH|DELETE)$", message = "Method must be GET, POST, PUT, PATCH, or DELETE") String method,
            @NotBlank @Size(max = 500) String baseUrl,
            @Size(max = 500) String path,
            String projectId,
            String environmentId,
            Map<String, String> headers,
            Map<String, String> queryParams,
            String requestBodySample,
            Boolean monitoringEnabled,
            @Min(1000) @Max(15000) Integer timeoutMs,
            @Min(100) @Max(599) Integer expectedStatus,
            @Size(max = 500) String tags
    ) {}

    public record UpdateApiEndpointRequest(
            @NotBlank @Size(max = 150) String name,
            @Size(max = 1000) String description,
            @NotBlank @Pattern(regexp = "(?i)^(GET|POST|PUT|PATCH|DELETE)$", message = "Method must be GET, POST, PUT, PATCH, or DELETE") String method,
            @NotBlank @Size(max = 500) String baseUrl,
            @Size(max = 500) String path,
            String projectId,
            String environmentId,
            Map<String, String> headers,
            Map<String, String> queryParams,
            String requestBodySample,
            Boolean monitoringEnabled,
            @Min(1000) @Max(15000) Integer timeoutMs,
            @Min(100) @Max(599) Integer expectedStatus,
            @Size(max = 500) String tags
    ) {}

    public record ToggleMonitoringRequest(boolean enabled) {}

    public record ApiEndpointResponse(
            String id,
            String workspaceId,
            String projectId,
            String environmentId,
            String name,
            String description,
            String method,
            String baseUrl,
            String path,
            String fullUrl,
            Map<String, String> headers,
            Map<String, String> queryParams,
            String requestBodySample,
            boolean monitoringEnabled,
            int timeoutMs,
            int expectedStatus,
            String tags,
            String createdBy,
            Instant createdAt,
            Instant updatedAt
    ) {}

    public record CreateEnvironmentRequest(
            @NotBlank @Size(max = 80) String name,
            @NotBlank @Size(max = 500) String baseUrl,
            String projectId,
            Map<String, String> variables,
            Boolean isDefault
    ) {}

    public record EnvironmentResponse(
            String id,
            String workspaceId,
            String projectId,
            String name,
            String baseUrl,
            Map<String, String> variables,
            boolean isDefault,
            Instant createdAt
    ) {}
}
