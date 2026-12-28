package com.apiguard.testing;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "test_assertions")
public class TestAssertion {

    @Id
    @Column(length = 36, nullable = false)
    private String id;

    @Column(name = "test_case_id", length = 36, nullable = false)
    private String testCaseId;

    @Column(name = "assertion_type", length = 40, nullable = false)
    private String assertionType;

    @Column(name = "field_path", length = 255)
    private String fieldPath;

    @Column(length = 30, nullable = false)
    private String operator;

    @Column(name = "expected_value", length = 1000)
    private String expectedValue;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public TestAssertion() {
    }

    @PrePersist
    void prePersist() {
        if (this.id == null) this.id = UUID.randomUUID().toString();
        if (this.createdAt == null) this.createdAt = Instant.now();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getTestCaseId() { return testCaseId; }
    public void setTestCaseId(String testCaseId) { this.testCaseId = testCaseId; }
    public String getAssertionType() { return assertionType; }
    public void setAssertionType(String assertionType) { this.assertionType = assertionType; }
    public String getFieldPath() { return fieldPath; }
    public void setFieldPath(String fieldPath) { this.fieldPath = fieldPath; }
    public String getOperator() { return operator; }
    public void setOperator(String operator) { this.operator = operator; }
    public String getExpectedValue() { return expectedValue; }
    public void setExpectedValue(String expectedValue) { this.expectedValue = expectedValue; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
