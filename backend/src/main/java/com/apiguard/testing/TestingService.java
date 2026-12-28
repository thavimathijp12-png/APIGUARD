package com.apiguard.testing;

import com.apiguard.audit.AuditService;
import com.apiguard.common.JsonUtils;
import com.apiguard.common.OutboundHttpResult;
import com.apiguard.common.PagedResponse;
import com.apiguard.common.ResourceNotFoundException;
import com.apiguard.common.SensitiveDataRedactor;
import com.apiguard.common.SsrfProtectedHttpClient;
import com.apiguard.notification.NotificationService;
import com.apiguard.security.RoleName;
import com.apiguard.security.UserPrincipal;
import com.apiguard.workspace.WorkspaceAccessService;
import com.fasterxml.jackson.core.type.TypeReference;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class TestingService {

    private static final int SNIPPET_MAX_LEN = 2000;

    private final ApiTestCaseRepository testCaseRepository;
    private final TestAssertionRepository assertionRepository;
    private final TestSuiteRepository suiteRepository;
    private final TestSuiteItemRepository suiteItemRepository;
    private final TestExecutionRepository executionRepository;
    private final SsrfProtectedHttpClient httpClient;
    private final AssertionEvaluator assertionEvaluator;
    private final WorkspaceAccessService accessService;
    private final NotificationService notificationService;
    private final AuditService auditService;
    private final JsonUtils jsonUtils;

    public TestingService(ApiTestCaseRepository testCaseRepository,
                          TestAssertionRepository assertionRepository,
                          TestSuiteRepository suiteRepository,
                          TestSuiteItemRepository suiteItemRepository,
                          TestExecutionRepository executionRepository,
                          SsrfProtectedHttpClient httpClient,
                          AssertionEvaluator assertionEvaluator,
                          WorkspaceAccessService accessService,
                          NotificationService notificationService,
                          AuditService auditService,
                          JsonUtils jsonUtils) {
        this.testCaseRepository = testCaseRepository;
        this.assertionRepository = assertionRepository;
        this.suiteRepository = suiteRepository;
        this.suiteItemRepository = suiteItemRepository;
        this.executionRepository = executionRepository;
        this.httpClient = httpClient;
        this.assertionEvaluator = assertionEvaluator;
        this.accessService = accessService;
        this.notificationService = notificationService;
        this.auditService = auditService;
        this.jsonUtils = jsonUtils;
    }

    @Transactional
    public TestingDtos.TestCaseResponse createTestCase(String workspaceId,
                                                       TestingDtos.CreateTestCaseRequest req,
                                                       UserPrincipal user) {
        accessService.requireRole(workspaceId, user, RoleName.ADMIN, RoleName.TEAM_LEAD, RoleName.DEVELOPER, RoleName.QA_ENGINEER);
        ApiTestCase tc = new ApiTestCase();
        tc.setWorkspaceId(workspaceId);
        tc.setApiEndpointId(blankToNull(req.apiEndpointId()));
        tc.setName(req.name().trim());
        tc.setDescription(req.description());
        tc.setHttpMethod(req.httpMethod().trim().toUpperCase(Locale.ROOT));
        tc.setRequestUrl(req.requestUrl().trim());
        tc.setHeadersJson(jsonUtils.toJson(req.headers()));
        tc.setQueryParamsJson(jsonUtils.toJson(req.queryParams()));
        tc.setRequestBody(req.requestBody());
        tc.setExpectedStatus(req.expectedStatus() != null ? req.expectedStatus() : 200);
        tc.setTimeoutMs(req.timeoutMs() != null ? req.timeoutMs() : 10_000);
        tc.setEnabled(req.enabled() == null || req.enabled());
        tc.setCreatedBy(user.getId());
        ApiTestCase saved = testCaseRepository.save(tc);

        replaceAssertions(saved.getId(), req.assertions());
        auditService.recordSimple(workspaceId, user.getId(), "TEST_CASE_CREATED", "TEST_CASE", saved.getId(),
                Map.of("name", saved.getName()));
        return toTestCaseResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<TestingDtos.TestCaseResponse> listTestCases(String workspaceId, UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        return testCaseRepository.findByWorkspaceIdOrderByCreatedAtDesc(workspaceId).stream()
                .map(this::toTestCaseResponse)
                .toList();
    }

    @Transactional
    public TestingDtos.TestCaseResponse updateTestCase(String workspaceId, String id,
                                                       TestingDtos.CreateTestCaseRequest req,
                                                       UserPrincipal user) {
        accessService.requireRole(workspaceId, user, RoleName.ADMIN, RoleName.TEAM_LEAD, RoleName.DEVELOPER, RoleName.QA_ENGINEER);
        ApiTestCase tc = testCaseRepository.findByIdAndWorkspaceId(id, workspaceId)
                .orElseThrow(() -> new ResourceNotFoundException("TestCase", id));
        tc.setName(req.name().trim());
        tc.setDescription(req.description());
        tc.setApiEndpointId(blankToNull(req.apiEndpointId()));
        tc.setHttpMethod(req.httpMethod().trim().toUpperCase(Locale.ROOT));
        tc.setRequestUrl(req.requestUrl().trim());
        tc.setHeadersJson(jsonUtils.toJson(req.headers()));
        tc.setQueryParamsJson(jsonUtils.toJson(req.queryParams()));
        tc.setRequestBody(req.requestBody());
        if (req.expectedStatus() != null) tc.setExpectedStatus(req.expectedStatus());
        if (req.timeoutMs() != null) tc.setTimeoutMs(req.timeoutMs());
        if (req.enabled() != null) tc.setEnabled(req.enabled());
        ApiTestCase saved = testCaseRepository.save(tc);

        if (req.assertions() != null) {
            replaceAssertions(saved.getId(), req.assertions());
        }
        return toTestCaseResponse(saved);
    }

    @Transactional
    public void deleteTestCase(String workspaceId, String id, UserPrincipal user) {
        accessService.requireRole(workspaceId, user, RoleName.ADMIN, RoleName.TEAM_LEAD, RoleName.DEVELOPER, RoleName.QA_ENGINEER);
        ApiTestCase tc = testCaseRepository.findByIdAndWorkspaceId(id, workspaceId)
                .orElseThrow(() -> new ResourceNotFoundException("TestCase", id));
        testCaseRepository.delete(tc);
        auditService.recordSimple(workspaceId, user.getId(), "TEST_CASE_DELETED", "TEST_CASE", id,
                Map.of("name", tc.getName()));
    }

    @Transactional
    public TestingDtos.TestExecutionResponse runTestCase(String workspaceId, String id, UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        ApiTestCase tc = testCaseRepository.findByIdAndWorkspaceId(id, workspaceId)
                .orElseThrow(() -> new ResourceNotFoundException("TestCase", id));
        return executeSingleCase(tc, null, null, user.getId());
    }

    @Transactional
    public TestingDtos.TestSuiteResponse createSuite(String workspaceId,
                                                     TestingDtos.CreateTestSuiteRequest req,
                                                     UserPrincipal user) {
        accessService.requireRole(workspaceId, user, RoleName.ADMIN, RoleName.TEAM_LEAD, RoleName.DEVELOPER, RoleName.QA_ENGINEER);
        TestSuite suite = new TestSuite();
        suite.setWorkspaceId(workspaceId);
        suite.setProjectId(blankToNull(req.projectId()));
        suite.setName(req.name().trim());
        suite.setDescription(req.description());
        suite.setStopOnFailure(Boolean.TRUE.equals(req.stopOnFailure()));
        suite.setCreatedBy(user.getId());
        TestSuite saved = suiteRepository.save(suite);

        if (req.testCaseIds() != null) {
            int order = 0;
            for (String tcId : req.testCaseIds()) {
                ApiTestCase tc = testCaseRepository.findByIdAndWorkspaceId(tcId, workspaceId)
                        .orElseThrow(() -> new ResourceNotFoundException("TestCase", tcId));
                TestSuiteItem item = new TestSuiteItem();
                item.setTestSuiteId(saved.getId());
                item.setTestCaseId(tc.getId());
                item.setExecutionOrder(order++);
                suiteItemRepository.save(item);
            }
        }
        return toSuiteResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<TestingDtos.TestSuiteResponse> listSuites(String workspaceId, UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        return suiteRepository.findByWorkspaceIdOrderByCreatedAtDesc(workspaceId).stream()
                .map(this::toSuiteResponse)
                .toList();
    }

    @Transactional
    public TestingDtos.SuiteExecutionResponse runSuite(String workspaceId, String suiteId, UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        TestSuite suite = suiteRepository.findByIdAndWorkspaceId(suiteId, workspaceId)
                .orElseThrow(() -> new ResourceNotFoundException("TestSuite", suiteId));
        List<TestSuiteItem> items = suiteItemRepository.findByTestSuiteIdOrderByExecutionOrderAsc(suite.getId());

        // Create summary row first so child executions share suiteRunId
        TestExecution summary = new TestExecution();
        summary.setWorkspaceId(workspaceId);
        summary.setTestSuiteId(suite.getId());
        summary.setTriggeredBy(user.getId());
        summary.setStatus("RUNNING");
        summary.setTotalTests(items.size());
        summary = executionRepository.save(summary);

        List<TestingDtos.TestExecutionResponse> caseResults = new ArrayList<>();
        int passed = 0;
        int failed = 0;
        long totalLatency = 0;

        for (TestSuiteItem item : items) {
            ApiTestCase tc = testCaseRepository.findByIdAndWorkspaceId(item.getTestCaseId(), workspaceId).orElse(null);
            if (tc == null || !tc.isEnabled()) {
                continue;
            }
            TestingDtos.TestExecutionResponse res = executeSingleCase(tc, suite.getId(), summary.getId(), user.getId());
            caseResults.add(res);
            totalLatency += res.responseTimeMs() != null ? res.responseTimeMs() : 0;
            if ("PASSED".equals(res.status())) {
                passed++;
            } else {
                failed++;
                if (suite.isStopOnFailure()) {
                    break;
                }
            }
        }

        int executedCount = passed + failed;
        summary.setTotalTests(executedCount);
        summary.setPassedTests(passed);
        summary.setFailedTests(failed);
        summary.setResponseTimeMs(totalLatency);
        summary.setStatus(failed == 0 && executedCount > 0 ? "PASSED" : (failed > 0 ? "FAILED" : "SKIPPED"));
        TestExecution savedSummary = executionRepository.save(summary);

        if (failed > 0) {
            notificationService.notifyWorkspaceMembers(
                    workspaceId,
                    "TEST_SUITE_FAILED",
                    "Test suite failed: " + suite.getName(),
                    failed + " of " + executedCount + " test cases failed.",
                    "TEST_SUITE",
                    suite.getId()
            );
        }

        auditService.recordSimple(workspaceId, user.getId(), "TEST_SUITE_EXECUTED", "TEST_SUITE", suite.getId(),
                Map.of("passed", passed, "failed", failed, "total", executedCount));

        return new TestingDtos.SuiteExecutionResponse(toExecutionResponse(savedSummary), caseResults);
    }

    @Transactional(readOnly = true)
    public List<TestingDtos.TestExecutionResponse> recentExecutions(String workspaceId, UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        return executionRepository.findTop20ByWorkspaceIdOrderByExecutedAtDesc(workspaceId).stream()
                .map(this::toExecutionResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public PagedResponse<TestingDtos.TestExecutionResponse> listExecutions(String workspaceId, int page, int size, UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        int safeSize = Math.min(Math.max(size, 1), 100);
        return PagedResponse.from(
                executionRepository.findByWorkspaceIdOrderByExecutedAtDesc(workspaceId, PageRequest.of(Math.max(page, 0), safeSize))
                        .map(this::toExecutionResponse)
        );
    }

    private TestingDtos.TestExecutionResponse executeSingleCase(ApiTestCase tc, String suiteId,
                                                              String suiteRunId, String triggeredBy) {
        List<TestAssertion> assertions = assertionRepository.findByTestCaseIdOrderByCreatedAtAsc(tc.getId());
        OutboundHttpResult httpResult = httpClient.execute(
                tc.getHttpMethod(),
                tc.getRequestUrl(),
                jsonUtils.toStringMap(tc.getHeadersJson()),
                jsonUtils.toStringMap(tc.getQueryParamsJson()),
                tc.getRequestBody(),
                tc.getTimeoutMs()
        );

        List<TestingDtos.AssertionResult> results = assertionEvaluator.evaluateAll(
                tc.getExpectedStatus(), assertions, httpResult);
        boolean allPassed = !httpResult.isNetworkError() && results.stream().allMatch(TestingDtos.AssertionResult::passed);

        TestExecution exec = new TestExecution();
        exec.setWorkspaceId(tc.getWorkspaceId());
        exec.setTestCaseId(tc.getId());
        exec.setTestSuiteId(suiteId);
        exec.setSuiteRunId(suiteRunId);
        exec.setApiEndpointId(tc.getApiEndpointId());
        exec.setTriggeredBy(triggeredBy);
        exec.setStatus(allPassed ? "PASSED" : "FAILED");
        exec.setTotalTests(1);
        exec.setPassedTests(allPassed ? 1 : 0);
        exec.setFailedTests(allPassed ? 0 : 1);
        exec.setHttpStatus(httpResult.statusCode() > 0 ? httpResult.statusCode() : null);
        exec.setResponseTimeMs(httpResult.responseTimeMs());
        exec.setResponseBodySnippet(SensitiveDataRedactor.truncate(httpResult.responseBody(), SNIPPET_MAX_LEN));
        exec.setAssertionResultsJson(jsonUtils.toJson(results));
        exec.setErrorMessage(SensitiveDataRedactor.truncate(httpResult.errorMessage(), 1000));

        return toExecutionResponse(executionRepository.save(exec));
    }

    private void replaceAssertions(String testCaseId, List<TestingDtos.AssertionInput> inputs) {
        assertionRepository.deleteByTestCaseId(testCaseId);
        if (inputs == null) return;
        for (TestingDtos.AssertionInput input : inputs) {
            TestAssertion a = new TestAssertion();
            a.setTestCaseId(testCaseId);
            a.setAssertionType(input.assertionType().trim().toUpperCase(Locale.ROOT));
            a.setFieldPath(input.fieldPath());
            a.setOperator(input.operator().trim().toUpperCase(Locale.ROOT));
            a.setExpectedValue(input.expectedValue());
            assertionRepository.save(a);
        }
    }

    private TestingDtos.TestCaseResponse toTestCaseResponse(ApiTestCase tc) {
        List<TestingDtos.AssertionResponse> assertions = assertionRepository.findByTestCaseIdOrderByCreatedAtAsc(tc.getId())
                .stream()
                .map(a -> new TestingDtos.AssertionResponse(
                        a.getId(), a.getAssertionType(), a.getFieldPath(), a.getOperator(), a.getExpectedValue()))
                .toList();
        return new TestingDtos.TestCaseResponse(
                tc.getId(), tc.getWorkspaceId(), tc.getApiEndpointId(), tc.getName(), tc.getDescription(),
                tc.getHttpMethod(), tc.getRequestUrl(),
                SensitiveDataRedactor.redactHeaders(jsonUtils.toStringMap(tc.getHeadersJson())),
                jsonUtils.toStringMap(tc.getQueryParamsJson()),
                tc.getRequestBody(), tc.getExpectedStatus(), tc.getTimeoutMs(), tc.isEnabled(),
                assertions, tc.getCreatedAt(), tc.getUpdatedAt()
        );
    }

    private TestingDtos.TestSuiteResponse toSuiteResponse(TestSuite suite) {
        List<TestingDtos.SuiteItemResponse> items = suiteItemRepository.findByTestSuiteIdOrderByExecutionOrderAsc(suite.getId())
                .stream()
                .map(item -> {
                    String tcName = testCaseRepository.findById(item.getTestCaseId())
                            .map(ApiTestCase::getName).orElse("(deleted)");
                    return new TestingDtos.SuiteItemResponse(item.getId(), item.getTestCaseId(), tcName, item.getExecutionOrder());
                })
                .toList();
        return new TestingDtos.TestSuiteResponse(
                suite.getId(), suite.getWorkspaceId(), suite.getProjectId(), suite.getName(),
                suite.getDescription(), suite.isStopOnFailure(), items, suite.getCreatedAt(), suite.getUpdatedAt()
        );
    }

    private TestingDtos.TestExecutionResponse toExecutionResponse(TestExecution e) {
        List<TestingDtos.AssertionResult> parsed = e.getAssertionResultsJson() != null
                ? jsonUtils.toList(e.getAssertionResultsJson(), new TypeReference<List<TestingDtos.AssertionResult>>() {})
                : Collections.emptyList();
        return new TestingDtos.TestExecutionResponse(
                e.getId(), e.getWorkspaceId(), e.getTestCaseId(), e.getTestSuiteId(), e.getApiEndpointId(),
                e.getSuiteRunId(), e.getTriggeredBy(), e.getStatus(), e.getTotalTests(), e.getPassedTests(),
                e.getFailedTests(), e.getHttpStatus(), e.getResponseTimeMs(), e.getResponseBodySnippet(),
                parsed, e.getErrorMessage(), e.getExecutedAt()
        );
    }

    private String blankToNull(String val) {
        return (val == null || val.isBlank()) ? null : val.trim();
    }
}
