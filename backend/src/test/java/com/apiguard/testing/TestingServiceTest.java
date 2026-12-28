package com.apiguard.testing;

import com.apiguard.audit.AuditService;
import com.apiguard.common.JsonUtils;
import com.apiguard.common.OutboundHttpResult;
import com.apiguard.common.ResourceNotFoundException;
import com.apiguard.common.SsrfProtectedHttpClient;
import com.apiguard.notification.NotificationService;
import com.apiguard.security.RoleName;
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
import static org.mockito.ArgumentMatchers.any;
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

    private TestingService testingService;
    private UserPrincipal user;

    @BeforeEach
    void setUp() {
        testingService = new TestingService(
                testCaseRepository, assertionRepository, suiteRepository, suiteItemRepository,
                executionRepository, httpClient, assertionEvaluator, accessService,
                notificationService, auditService, new JsonUtils(new ObjectMapper())
        );
        user = new UserPrincipal("u-1", "QA", "qa@apiguard.io", "hash", RoleName.QA_ENGINEER.name(), true);
    }

    @Test
    void runSuite_stopOnFailure_stopsAfterFirstFailureAndNotifies() {
        TestSuite suite = new TestSuite();
        suite.setId("s-1");
        suite.setWorkspaceId("ws-1");
        suite.setName("Smoke");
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
        tc1.setRequestUrl("https://api.example.com/1");
        tc1.setExpectedStatus(200);
        tc1.setTimeoutMs(5000);
        tc1.setEnabled(true);

        when(suiteRepository.findByIdAndWorkspaceId("s-1", "ws-1")).thenReturn(Optional.of(suite));
        when(suiteItemRepository.findByTestSuiteIdOrderByExecutionOrderAsc("s-1")).thenReturn(List.of(item1, item2));
        when(testCaseRepository.findByIdAndWorkspaceId("tc-1", "ws-1")).thenReturn(Optional.of(tc1));
        when(assertionRepository.findByTestCaseIdOrderByCreatedAtAsc("tc-1")).thenReturn(List.of());
        when(executionRepository.save(any(TestExecution.class))).thenAnswer(inv -> {
            TestExecution e = inv.getArgument(0);
            if (e.getId() == null) e.setId("ex-" + System.nanoTime());
            return e;
        });
        when(httpClient.execute(any(), any(), any(), any(), any(), anyInt()))
                .thenReturn(new OutboundHttpResult(500, Map.of(), "fail", 50, 4, false, "https://api.example.com/1", null));
        when(assertionEvaluator.evaluateAll(eq(200), anyList(), any()))
                .thenReturn(List.of(new TestingDtos.AssertionResult("STATUS_CODE", null, "EQUALS", "200", "500", false, "mismatch")));

        var res = testingService.runSuite("ws-1", "s-1", user);

        assertEquals("FAILED", res.summary().status());
        assertEquals(1, res.summary().totalTests());
        assertEquals(1, res.summary().failedTests());
        verify(testCaseRepository, never()).findByIdAndWorkspaceId("tc-2", "ws-1");
        verify(notificationService).notifyWorkspaceMembers(eq("ws-1"), eq("TEST_SUITE_FAILED"), anyString(), anyString(), eq("TEST_SUITE"), eq("s-1"));
    }

    @Test
    void runSuite_missingSuite_throwsNotFound() {
        when(suiteRepository.findByIdAndWorkspaceId("missing", "ws-1")).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> testingService.runSuite("ws-1", "missing", user));
    }
}
