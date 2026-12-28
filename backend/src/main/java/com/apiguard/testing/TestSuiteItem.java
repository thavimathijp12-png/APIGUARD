package com.apiguard.testing;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "test_suite_items")
public class TestSuiteItem {

    @Id
    @Column(length = 36, nullable = false)
    private String id;

    @Column(name = "test_suite_id", length = 36, nullable = false)
    private String testSuiteId;

    @Column(name = "test_case_id", length = 36, nullable = false)
    private String testCaseId;

    @Column(name = "execution_order", nullable = false)
    private int executionOrder = 0;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public TestSuiteItem() {
    }

    @PrePersist
    void prePersist() {
        if (this.id == null) this.id = UUID.randomUUID().toString();
        if (this.createdAt == null) this.createdAt = Instant.now();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getTestSuiteId() { return testSuiteId; }
    public void setTestSuiteId(String testSuiteId) { this.testSuiteId = testSuiteId; }
    public String getTestCaseId() { return testCaseId; }
    public void setTestCaseId(String testCaseId) { this.testCaseId = testCaseId; }
    public int getExecutionOrder() { return executionOrder; }
    public void setExecutionOrder(int executionOrder) { this.executionOrder = executionOrder; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
