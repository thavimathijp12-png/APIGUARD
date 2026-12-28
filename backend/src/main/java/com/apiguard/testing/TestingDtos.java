package com.apiguard.testing;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;
import java.util.Map;

public final class TestingDtos {

    private TestingDtos() {
    }

    public record AssertionInput(
            @NotBlank String assertionType, // STATUS_CODE, JSON_PATH, RESPONSE_TIME, HEADER, BODY_CONTAINS
            String fieldPath,
            @NotBlank String operator, // EQUALS, NOT_EQUALS, CONTAINS, EXISTS, LESS_THAN, GREATER_THAN
            String expectedValue
    ) {}

    public record AssertionResult(
            String assertionType,
            String fieldPath,
            String operator,
            String expectedValue,
            String actualValue,
            boolean passed,
            String message
    ) {}

    public record CreateTestCaseRequest(
            @NotBlank @Size(max = 150) String name,
            @Size(max = 1000) String description,
            String apiEndpointId,
            @NotBlank @Pattern(regexp = "(?i)^(GET|POST|PUT|PATCH|DELETE)$") String httpMethod,
            @NotBlank @Size(max = 1000) String requestUrl,
            Map<String, String> headers,
            Map<String, String> queryParams,
            String requestBody,
            @Min(100) @Max(599) Integer expectedStatus,
            @Min(1000) @Max(15000) Integer timeoutMs,
            Boolean enabled,
            @Valid List<AssertionInput> assertions
    ) {}

    public record TestCaseResponse(
            String id,
            String workspaceId,
            String apiEndpointId,
            String name,
            String description,
            String httpMethod,
            String requestUrl,
            Map<String, String> headers,
            Map<String, String> queryParams,
            String requestBody,
            int expectedStatus,
            int timeoutMs,
            boolean enabled,
            List<AssertionResponse> assertions,
            Instant createdAt,
            Instant updatedAt
    ) {}

    public record AssertionResponse(
            String id,
            String assertionType,
            String fieldPath,
            String operator,
            String expectedValue
    ) {}

    public record CreateTestSuiteRequest(
            @NotBlank @Size(max = 150) String name,
            @Size(max = 1000) String description,
            String projectId,
            Boolean stopOnFailure,
            List<String> testCaseIds
    ) {}

    public record TestSuiteResponse(
            String id,
            String workspaceId,
            String projectId,
            String name,
            String description,
            boolean stopOnFailure,
            List<SuiteItemResponse> items,
            Instant createdAt,
            Instant updatedAt
    ) {}

    public record SuiteItemResponse(
            String id,
            String testCaseId,
            String testCaseName,
            int executionOrder
    ) {}

    public record TestExecutionResponse(
            String id,
            String workspaceId,
            String testCaseId,
            String testSuiteId,
            String apiEndpointId,
            String suiteRunId,
            String triggeredBy,
            String status,
            int totalTests,
            int passedTests,
            int failedTests,
            Integer httpStatus,
            Long responseTimeMs,
            String responseBodySnippet,
            List<AssertionResult> assertionResults,
            String errorMessage,
            Instant executedAt
    ) {}

    public record SuiteExecutionResponse(
            TestExecutionResponse summary,
            List<TestExecutionResponse> caseResults
    ) {}
}
