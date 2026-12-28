package com.apiguard.incident;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "incident_comments")
public class IncidentComment {

    @Id
    @Column(length = 36, nullable = false)
    private String id;

    @Column(name = "incident_id", length = 36, nullable = false)
    private String incidentId;

    @Column(name = "user_id", length = 36)
    private String userId;

    @Column(columnDefinition = "text", nullable = false)
    private String comment;

    @Column(name = "is_system_event", nullable = false)
    private boolean systemEvent = false;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public IncidentComment() {
    }

    @PrePersist
    void prePersist() {
        if (this.id == null) this.id = UUID.randomUUID().toString();
        if (this.createdAt == null) this.createdAt = Instant.now();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getIncidentId() { return incidentId; }
    public void setIncidentId(String incidentId) { this.incidentId = incidentId; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getComment() { return comment; }
    public void setComment(String comment) { this.comment = comment; }
    public boolean isSystemEvent() { return systemEvent; }
    public void setSystemEvent(boolean systemEvent) { this.systemEvent = systemEvent; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
