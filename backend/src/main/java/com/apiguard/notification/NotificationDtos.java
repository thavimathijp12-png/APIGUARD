package com.apiguard.notification;

import java.time.Instant;

public final class NotificationDtos {

    private NotificationDtos() {
    }

    public record NotificationResponse(
            String id,
            String workspaceId,
            String type,
            String title,
            String message,
            String referenceType,
            String referenceId,
            boolean read,
            Instant readAt,
            Instant createdAt
    ) {
        public static NotificationResponse from(Notification n) {
            return new NotificationResponse(
                    n.getId(), n.getWorkspaceId(), n.getType(), n.getTitle(), n.getMessage(),
                    n.getReferenceType(), n.getReferenceId(), n.isRead(), n.getReadAt(), n.getCreatedAt()
            );
        }
    }

    public record NotificationPreferencesDto(
            String workspaceId,
            boolean emailEnabled,
            boolean incidentAlerts,
            boolean monitoringAlerts,
            boolean testFailureAlerts,
            boolean weeklyReportEnabled,
            Instant updatedAt
    ) {}

    public record UpdateNotificationPreferencesRequest(
            boolean emailEnabled,
            boolean incidentAlerts,
            boolean monitoringAlerts,
            boolean testFailureAlerts,
            boolean weeklyReportEnabled
    ) {}
}
