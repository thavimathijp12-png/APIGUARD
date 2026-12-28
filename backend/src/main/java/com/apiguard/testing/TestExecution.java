package com.apiguard.testing;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "test_executions")
public class TestExecution {

    @Id
    @Column(length = 36, nullable = false)
    private String id;

    @Column(name = "workspace_id", length = 36, nullable = false)
    private String workspaceId;

    @Column(name = "test_case_id", length = 36)
    private String testCaseId;

    @Column(name = "test_suite_id", length = 36)
    private String testSuiteId;

    @Column(name = "api_endpoint_id", length = 36)
    private String apiEndpointId;

    @Column(name = "suite_run_id", length = 36)
    private String suiteRunId;

    @Column(name = "triggered_by", length = 36)
    private String triggeredBy;

    @Column(length = 20, nullable = false)
    private String status;

    @Column(name = "total_tests", nullable = false)
    private int totalTests = 1;

    @Column(name = "passed_tests", nullable = false)
    private int passedTests = 0;

    @Column(name = "failed_tests", nullable = false)
    private int failedTests = 0;

    @Column(name = "http_status")
    private Integer httpStatus;

    @Column(name = "response_time_ms")
    private Long responseTimeMs;

    @Column(name = "response_body_snippet", columnDefinition = "text")
    private String responseBodySnippet;

    @Column(name = "assertion_results_json", columnDefinition = "json")
    private String assertionResultsJson;

    @Column(name = "error_message", length = 1000)
    private String errorMessage;

    @Column(name = "executed_at", nullable = false, updatable = false)
    private Instant executedAt;

    public TestExecution() {
    }

    @PrePersist
    void prePersist() {
        if (this.id == null) this.id = UUID.randomUUID().toString();
        if (this.executedAt == null) this.executedAt = Instant.now();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getWorkspaceId() { return workspaceId; }
    public void setWorkspaceId(String workspaceId) { this.workspaceId = workspaceId; }
    public String getTestCaseId() { return testCaseId; }
    public void setTestCaseId(String testCaseId) { this.testCaseId = testCaseId; }
    public String getTestSuiteId() { return testSuiteId; }
    public void setTestSuiteId(String testSuiteId) { this.testSuiteId = testSuiteId; }
    public String getApiEndpointId() { return apiEndpointId; }
    public void setApiEndpointId(String apiEndpointId) { this.apiEndpointId = apiEndpointId; }
    public String getSuiteRunId() { return suiteRunId; }
    public void setSuiteRunId(String suiteRunId) { this.suiteRunId = suiteRunId; }
    public String getTriggeredBy() { return triggeredBy; }
    public void setTriggeredBy(String triggeredBy) { this.triggeredBy = triggeredBy; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public int getTotalTests() { return totalTests; }
    public void setTotalTests(int totalTests) { this.totalTests = totalTests; }
    public int getPassedTests() { return passedTests; }
    public void setPassedTests(int passedTests) { this.passedTests = passedTests; }
    public int getFailedTests() { return failedTests; }
    public void setFailedTests(int failedTests) { this.failedTests = failedTests; }
    public Integer getHttpStatus() { return httpStatus; }
    public void setHttpStatus(Integer httpStatus) { this.httpStatus = httpStatus; }
    public Long getResponseTimeMs() { return responseTimeMs; }
    public void setResponseTimeMs(Long responseTimeMs) { this.responseTimeMs = responseTimeMs; }
    public String getResponseBodySnippet() { return responseBodySnippet; }
    public void setResponseBodySnippet(String responseBodySnippet) { this.responseBodySnippet = responseBodySnippet; }
    public String getAssertionResultsJson() { return assertionResultsJson; }
    public void setAssertionResultsJson(String assertionResultsJson) { this.assertionResultsJson = assertionResultsJson; }
    public String getErrorMessage() { return errorMessage; }
    public void setErrorMessage(String errorMessage) { this.errorMessage = errorMessage; }
    public Instant getExecutedAt() { return executedAt; }
    public void setExecutedAt(Instant executedAt) { this.executedAt = executedAt; }
}
