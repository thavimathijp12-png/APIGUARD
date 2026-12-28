package com.apiguard.testing;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;

public interface TestExecutionRepository extends JpaRepository<TestExecution, String> {
    Page<TestExecution> findByWorkspaceIdOrderByExecutedAtDesc(String workspaceId, Pageable pageable);
    List<TestExecution> findTop20ByWorkspaceIdOrderByExecutedAtDesc(String workspaceId);
    List<TestExecution> findByWorkspaceIdAndExecutedAtAfterOrderByExecutedAtAsc(String workspaceId, Instant after);
    List<TestExecution> findByTestCaseIdOrderByExecutedAtDesc(String testCaseId);
    List<TestExecution> findByTestSuiteIdAndSuiteRunIdIsNullOrderByExecutedAtDesc(String testSuiteId);
    long countByWorkspaceIdAndStatus(String workspaceId, String status);
    long countByWorkspaceId(String workspaceId);
}
