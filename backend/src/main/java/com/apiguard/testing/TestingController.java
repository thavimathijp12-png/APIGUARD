package com.apiguard.testing;

import com.apiguard.common.MessageResponse;
import com.apiguard.common.PagedResponse;
import com.apiguard.security.CurrentUser;
import com.apiguard.security.UserPrincipal;
import com.apiguard.workspace.WorkspaceAccessService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/tests")
@Tag(name = "Testing", description = "API test cases, assertions, test suites, and execution history")
public class TestingController {

    private final TestingService testingService;
    private final WorkspaceAccessService accessService;

    public TestingController(TestingService testingService, WorkspaceAccessService accessService) {
        this.testingService = testingService;
        this.accessService = accessService;
    }

    @GetMapping("/cases")
    public List<TestingDtos.TestCaseResponse> listCases(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @CurrentUser UserPrincipal user) {
        return testingService.listTestCases(resolveWs(headerWs, queryWs, user), user);
    }

    @PostMapping("/cases")
    public ResponseEntity<TestingDtos.TestCaseResponse> createCase(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @Valid @RequestBody TestingDtos.CreateTestCaseRequest req,
            @CurrentUser UserPrincipal user) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(testingService.createTestCase(resolveWs(headerWs, queryWs, user), req, user));
    }

    @PutMapping("/cases/{id}")
    public TestingDtos.TestCaseResponse updateCase(
            @PathVariable String id,
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @Valid @RequestBody TestingDtos.CreateTestCaseRequest req,
            @CurrentUser UserPrincipal user) {
        return testingService.updateTestCase(resolveWs(headerWs, queryWs, user), id, req, user);
    }

    @DeleteMapping("/cases/{id}")
    public MessageResponse deleteCase(
            @PathVariable String id,
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @CurrentUser UserPrincipal user) {
        testingService.deleteTestCase(resolveWs(headerWs, queryWs, user), id, user);
        return new MessageResponse("Test case deleted successfully");
    }

    @PostMapping("/cases/{id}/run")
    public TestingDtos.TestExecutionResponse runCase(
            @PathVariable String id,
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @CurrentUser UserPrincipal user) {
        return testingService.runTestCase(resolveWs(headerWs, queryWs, user), id, user);
    }

    @GetMapping("/suites")
    public List<TestingDtos.TestSuiteResponse> listSuites(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @CurrentUser UserPrincipal user) {
        return testingService.listSuites(resolveWs(headerWs, queryWs, user), user);
    }

    @PostMapping("/suites")
    public ResponseEntity<TestingDtos.TestSuiteResponse> createSuite(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @Valid @RequestBody TestingDtos.CreateTestSuiteRequest req,
            @CurrentUser UserPrincipal user) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(testingService.createSuite(resolveWs(headerWs, queryWs, user), req, user));
    }

    @PostMapping("/suites/{id}/run")
    public TestingDtos.SuiteExecutionResponse runSuite(
            @PathVariable String id,
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @CurrentUser UserPrincipal user) {
        return testingService.runSuite(resolveWs(headerWs, queryWs, user), id, user);
    }

    @GetMapping("/executions/recent")
    public List<TestingDtos.TestExecutionResponse> recentExecutions(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @CurrentUser UserPrincipal user) {
        return testingService.recentExecutions(resolveWs(headerWs, queryWs, user), user);
    }

    @GetMapping("/executions")
    public PagedResponse<TestingDtos.TestExecutionResponse> listExecutions(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "25") int size,
            @CurrentUser UserPrincipal user) {
        return testingService.listExecutions(resolveWs(headerWs, queryWs, user), page, size, user);
    }

    private String resolveWs(String headerWs, String queryWs, UserPrincipal user) {
        return accessService.resolveWorkspaceId(headerWs != null && !headerWs.isBlank() ? headerWs : queryWs, user);
    }
}
