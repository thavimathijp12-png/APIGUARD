package com.apiguard.incident;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

public final class IncidentDtos {

    private IncidentDtos() {
    }

    public record CreateIncidentRequest(
            @NotBlank @Size(max = 200) String title,
            String description,
            String apiEndpointId,
            String severity,
            String assignedTo
    ) {}

    public record UpdateIncidentRequest(
            @Size(max = 200) String title,
            String description,
            String severity,
            String status,
            String assignedTo
    ) {}

    public record AddCommentRequest(
            @NotBlank @Size(max = 4000) String comment
    ) {}

    public record CommentResponse(
            String id,
            String incidentId,
            String userId,
            String comment,
            boolean systemEvent,
            Instant createdAt
    ) {}

    public record TimelineEventResponse(
            String id,
            String incidentId,
            String actorId,
            String eventType,
            String message,
            String oldValue,
            String newValue,
            Instant createdAt
    ) {}

    public record IncidentResponse(
            String id,
            String workspaceId,
            String apiEndpointId,
            String title,
            String description,
            String severity,
            String status,
            String source,
            String assignedTo,
            String reportedBy,
            Instant acknowledgedAt,
            Instant resolvedAt,
            Instant createdAt,
            Instant updatedAt
    ) {}

    public record IncidentDetailResponse(
            IncidentResponse incident,
            List<CommentResponse> comments,
            List<TimelineEventResponse> timeline
    ) {}
}
