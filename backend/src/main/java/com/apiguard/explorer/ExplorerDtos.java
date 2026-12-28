package com.apiguard.explorer;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.Map;

public final class ExplorerDtos {

    private ExplorerDtos() {
    }

    public record ExecuteRequest(
            @NotBlank @Pattern(regexp = "(?i)^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)$") String method,
            @NotBlank @Size(max = 1000) String url,
            Map<String, String> headers,
            Map<String, String> queryParams,
            String body,
            @Min(1000) @Max(15000) Integer timeoutMs,
            String collectionId,
            @Size(max = 150) String name,
            Boolean saveToHistory
    ) {}

    public record ExecuteResponse(
            String historyId,
            String method,
            String url,
            String finalUrl,
            int statusCode,
            Map<String, String> responseHeaders,
            String responseBody,
            long responseTimeMs,
            long responseSizeBytes,
            boolean truncated,
            String errorMessage,
            Instant executedAt
    ) {}

    public record CreateCollectionRequest(
            @NotBlank @Size(max = 150) String name,
            @Size(max = 500) String description
    ) {}

    public record CollectionResponse(
            String id,
            String workspaceId,
            String name,
            String description,
            String createdBy,
            Instant createdAt,
            Instant updatedAt
    ) {}

    public record HistoryResponse(
            String id,
            String workspaceId,
            String collectionId,
            String userId,
            String name,
            String method,
            String url,
            Map<String, String> headers,
            Map<String, String> queryParams,
            Integer responseStatus,
            Map<String, String> responseHeaders,
            String responseBody,
            Long responseTimeMs,
            String errorMessage,
            Instant executedAt
    ) {}
}
