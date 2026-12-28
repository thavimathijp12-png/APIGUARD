package com.apiguard.notification;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "notification_preferences")
public class NotificationPreference {

    @Id
    @Column(length = 36, nullable = false)
    private String id;

    @Column(name = "workspace_id", length = 36, nullable = false)
    private String workspaceId;

    @Column(name = "user_id", length = 36, nullable = false)
    private String userId;

    @Column(name = "email_enabled", nullable = false)
    private boolean emailEnabled = true;

    @Column(name = "incident_alerts", nullable = false)
    private boolean incidentAlerts = true;

    @Column(name = "monitoring_alerts", nullable = false)
    private boolean monitoringAlerts = true;

    @Column(name = "test_failure_alerts", nullable = false)
    private boolean testFailureAlerts = true;

    @Column(name = "weekly_report_enabled", nullable = false)
    private boolean weeklyReportEnabled = false;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public NotificationPreference() {
    }

    @PrePersist
    void prePersist() {
        if (this.id == null) this.id = UUID.randomUUID().toString();
        this.updatedAt = Instant.now();
    }

    @PreUpdate
    void preUpdate() {
        this.updatedAt = Instant.now();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getWorkspaceId() { return workspaceId; }
    public void setWorkspaceId(String workspaceId) { this.workspaceId = workspaceId; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public boolean isEmailEnabled() { return emailEnabled; }
    public void setEmailEnabled(boolean emailEnabled) { this.emailEnabled = emailEnabled; }
    public boolean isIncidentAlerts() { return incidentAlerts; }
    public void setIncidentAlerts(boolean incidentAlerts) { this.incidentAlerts = incidentAlerts; }
    public boolean isMonitoringAlerts() { return monitoringAlerts; }
    public void setMonitoringAlerts(boolean monitoringAlerts) { this.monitoringAlerts = monitoringAlerts; }
    public boolean isTestFailureAlerts() { return testFailureAlerts; }
    public void setTestFailureAlerts(boolean testFailureAlerts) { this.testFailureAlerts = testFailureAlerts; }
    public boolean isWeeklyReportEnabled() { return weeklyReportEnabled; }
    public void setWeeklyReportEnabled(boolean weeklyReportEnabled) { this.weeklyReportEnabled = weeklyReportEnabled; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
