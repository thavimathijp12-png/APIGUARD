package com.apiguard.testing;

import com.apiguard.audit.AuditService;
import com.apiguard.common.JsonUtils;
import com.apiguard.common.OutboundHttpResult;
import com.apiguard.common.ResourceNotFoundException;
import com.apiguard.common.SsrfProtectedHttpClient;
import com.apiguard.notification.NotificationService;
import com.apiguard.security.UserPrincipal;
import com.apiguard.workspace.WorkspaceAccessService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TestingServiceTest {

    @Mock private ApiTestCaseRepository testCaseRepository;
    @Mock private TestAssertionRepository assertionRepository;
    @Mock private TestSuiteRepository suiteRepository;
    @Mock private TestSuiteItemRepository suiteItemRepository;
    @Mock private TestExecutionRepository executionRepository;
    @Mock private SsrfProtectedHttpClient httpClient;
    @Mock private AssertionEvaluator assertionEvaluator;
    @Mock private WorkspaceAccessService accessService;
    @Mock private NotificationService notificationService;
    @Mock private AuditService auditService;

    private TestingService service;
    private UserPrincipal user;

    @BeforeEach
    void setUp() {
        service = new TestingService(testCaseRepository, assertionRepository, suiteRepository,
                suiteItemRepository, executionRepository, httpClient, assertionEvaluator,
                accessService, notificationService, auditService, new JsonUtils(new ObjectMapper()));
        user = new UserPrincipal("u-1", "QA", "qa@apiguardian-demo.internal", "hash", "QA_ENGINEER", true);
    }

    @Test
    void runTestCaseThrowsWhenMissingInWorkspace() {
        when(testCaseRepository.findByIdAndWorkspaceId("tc-missing", "ws-1")).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> service.runTestCase("ws-1", "tc-missing", user));
    }

    @Test
    void runSuiteMarksEmptySuiteAsSkipped() {
        TestSuite suite = new TestSuite();
        suite.setId("suite-1");
        suite.setWorkspaceId("ws-1");
        suite.setName("Empty Suite");
        when(suiteRepository.findByIdAndWorkspaceId("suite-1", "ws-1")).thenReturn(Optional.of(suite));
        when(suiteItemRepository.findByTestSuiteIdOrderByExecutionOrderAsc("suite-1")).thenReturn(List.of());
        when(executionRepository.save(any(TestExecution.class))).thenAnswer(inv -> {
            TestExecution e = inv.getArgument(0);
            if (e.getId() == null) e.setId("exec-1");
            return e;
        });

        TestingDtos.SuiteExecutionResponse res = service.runSuite("ws-1", "suite-1", user);

        assertEquals("SKIPPED", res.summary().status());
        assertEquals(0, res.summary().totalTests());
        assertTrue(res.caseResults().isEmpty());
        verifyNoInteractions(notificationService);
    }

    @Test
    void runSuiteStopsOnFailureAndNotifiesWorkspaceMembers() {
        TestSuite suite = new TestSuite();
        suite.setId("suite-1");
        suite.setWorkspaceId("ws-1");
        suite.setName("Critical Suite");
        suite.setStopOnFailure(true);

        TestSuiteItem item1 = new TestSuiteItem();
        item1.setTestCaseId("tc-1");
        item1.setExecutionOrder(0);
        TestSuiteItem item2 = new TestSuiteItem();
        item2.setTestCaseId("tc-2");
        item2.setExecutionOrder(1);

        ApiTestCase tc1 = new ApiTestCase();
        tc1.setId("tc-1");
        tc1.setWorkspaceId("ws-1");
        tc1.setHttpMethod("GET");
        tc1.setRequestUrl("https://api.example.internal/1");
        tc1.setExpectedStatus(200);
        tc1.setTimeoutMs(3000);
        tc1.setEnabled(true);

        when(suiteRepository.findByIdAndWorkspaceId("suite-1", "ws-1")).thenReturn(Optional.of(suite));
        when(suiteItemRepository.findByTestSuiteIdOrderByExecutionOrderAsc("suite-1")).thenReturn(List.of(item1, item2));
        when(testCaseRepository.findByIdAndWorkspaceId("tc-1", "ws-1")).thenReturn(Optional.of(tc1));
        when(assertionRepository.findByTestCaseIdOrderByCreatedAtAsc("tc-1")).thenReturn(List.of());
        when(httpClient.execute(anyString(), anyString(), anyMap(), anyMap(), any(), anyInt()))
                .thenReturn(new OutboundHttpResult(500, Map.of(), "err", 100L, 3L, false, "https://api.example.internal/1", null));
        when(assertionEvaluator.evaluateAll(eq(200), anyList(), any(OutboundHttpResult.class)))
                .thenReturn(List.of(new TestingDtos.AssertionResult("STATUS_CODE", "status", "EQUALS", "200", "500", false, "Mismatch")));
        when(executionRepository.save(any(TestExecution.class))).thenAnswer(inv -> {
            TestExecution e = inv.getArgument(0);
            if (e.getId() == null) e.setId("exec-" + System.nanoTime());
            return e;
        });

        TestingDtos.SuiteExecutionResponse res = service.runSuite("ws-1", "suite-1", user);

        assertEquals("FAILED", res.summary().status());
        assertEquals(1, res.summary().totalTests());
        assertEquals(1, res.summary().failedTests());
        assertEquals(1, res.caseResults().size());
        verify(testCaseRepository, never()).findByIdAndWorkspaceId("tc-2", "ws-1");
        verify(notificationService).notifyWorkspaceMembers(eq("ws-1"), eq("TEST_SUITE_FAILED"),
                contains("Critical Suite"), anyString(), eq("TEST_SUITE"), eq("suite-1"));
    }

    @Test
    void deleteTestCaseRequiresWorkspaceAccessAndAudits() {
        ApiTestCase tc = new ApiTestCase();
        tc.setId("tc-1");
        tc.setWorkspaceId("ws-1");
        tc.setName("Balance 200");
        when(testCaseRepository.findByIdAndWorkspaceId("tc-1", "ws-1")).thenReturn(Optional.of(tc));

        service.deleteTestCase("ws-1", "tc-1", user);

        verify(testCaseRepository).delete(tc);
        verify(auditService).recordSimple(eq("ws-1"), eq("u-1"), eq("TEST_CASE_DELETED"), eq("TEST_CASE"), eq("tc-1"), anyMap());
    }
}
