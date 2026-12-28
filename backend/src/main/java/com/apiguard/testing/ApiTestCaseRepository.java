package com.apiguard.testing;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ApiTestCaseRepository extends JpaRepository<ApiTestCase, String> {
    List<ApiTestCase> findByWorkspaceIdOrderByCreatedAtDesc(String workspaceId);
    Optional<ApiTestCase> findByIdAndWorkspaceId(String id, String workspaceId);
    long countByWorkspaceId(String workspaceId);
}
