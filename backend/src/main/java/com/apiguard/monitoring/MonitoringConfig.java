package com.apiguard.monitoring;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "monitoring_configs")
public class MonitoringConfig {

    @Id
    @Column(length = 36, nullable = false)
    private String id;

    @Column(name = "workspace_id", length = 36, nullable = false)
    private String workspaceId;

    @Column(name = "api_endpoint_id", length = 36, nullable = false, unique = true)
    private String apiEndpointId;

    @Column(name = "interval_code", length = 10, nullable = false)
    private String intervalCode = "5m";

    @Column(name = "interval_seconds", nullable = false)
    private int intervalSeconds = 300;

    @Column(name = "timeout_ms", nullable = false)
    private int timeoutMs = 10_000;

    @Column(name = "expected_status", nullable = false)
    private int expectedStatus = 200;

    @Column(name = "failure_threshold", nullable = false)
    private int failureThreshold = 3;

    @Column(name = "consecutive_failures", nullable = false)
    private int consecutiveFailures = 0;

    @Column(nullable = false)
    private boolean enabled = true;

    @Column(nullable = false)
    private boolean paused = false;

    @Column(name = "last_checked_at")
    private Instant lastCheckedAt;

    @Column(name = "next_run_at")
    private Instant nextRunAt;

    @Column(name = "last_status", length = 20, nullable = false)
    private String lastStatus = "UNKNOWN";

    @Column(name = "last_response_time_ms")
    private Long lastResponseTimeMs;

    @Column(name = "running_lock", nullable = false)
    private boolean runningLock = false;

    @Column(name = "lock_acquired_at")
    private Instant lockAcquiredAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public MonitoringConfig() {
    }

    @PrePersist
    void prePersist() {
        Instant now = Instant.now();
        if (this.id == null) this.id = UUID.randomUUID().toString();
        if (this.createdAt == null) this.createdAt = now;
        if (this.nextRunAt == null) this.nextRunAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    void preUpdate() {
        this.updatedAt = Instant.now();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getWorkspaceId() { return workspaceId; }
    public void setWorkspaceId(String workspaceId) { this.workspaceId = workspaceId; }
    public String getApiEndpointId() { return apiEndpointId; }
    public void setApiEndpointId(String apiEndpointId) { this.apiEndpointId = apiEndpointId; }
    public String getIntervalCode() { return intervalCode; }
    public void setIntervalCode(String intervalCode) { this.intervalCode = intervalCode; }
    public int getIntervalSeconds() { return intervalSeconds; }
    public void setIntervalSeconds(int intervalSeconds) { this.intervalSeconds = intervalSeconds; }
    public int getTimeoutMs() { return timeoutMs; }
    public void setTimeoutMs(int timeoutMs) { this.timeoutMs = timeoutMs; }
    public int getExpectedStatus() { return expectedStatus; }
    public void setExpectedStatus(int expectedStatus) { this.expectedStatus = expectedStatus; }
    public int getFailureThreshold() { return failureThreshold; }
    public void setFailureThreshold(int failureThreshold) { this.failureThreshold = failureThreshold; }
    public int getConsecutiveFailures() { return consecutiveFailures; }
    public void setConsecutiveFailures(int consecutiveFailures) { this.consecutiveFailures = consecutiveFailures; }
    public boolean isEnabled() { return enabled; }
    public void setEnabled(boolean enabled) { this.enabled = enabled; }
    public boolean isPaused() { return paused; }
    public void setPaused(boolean paused) { this.paused = paused; }
    public Instant getLastCheckedAt() { return lastCheckedAt; }
    public void setLastCheckedAt(Instant lastCheckedAt) { this.lastCheckedAt = lastCheckedAt; }
    public Instant getNextRunAt() { return nextRunAt; }
    public void setNextRunAt(Instant nextRunAt) { this.nextRunAt = nextRunAt; }
    public String getLastStatus() { return lastStatus; }
    public void setLastStatus(String lastStatus) { this.lastStatus = lastStatus; }
    public Long getLastResponseTimeMs() { return lastResponseTimeMs; }
    public void setLastResponseTimeMs(Long lastResponseTimeMs) { this.lastResponseTimeMs = lastResponseTimeMs; }
    public boolean isRunningLock() { return runningLock; }
    public void setRunningLock(boolean runningLock) { this.runningLock = runningLock; }
    public Instant getLockAcquiredAt() { return lockAcquiredAt; }
    public void setLockAcquiredAt(Instant lockAcquiredAt) { this.lockAcquiredAt = lockAcquiredAt; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
