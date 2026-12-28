package com.apiguard.testing;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TestSuiteRepository extends JpaRepository<TestSuite, String> {
    List<TestSuite> findByWorkspaceIdOrderByCreatedAtDesc(String workspaceId);
    Optional<TestSuite> findByIdAndWorkspaceId(String id, String workspaceId);
    long countByWorkspaceId(String workspaceId);
}
