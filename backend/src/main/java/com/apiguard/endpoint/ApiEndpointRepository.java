package com.apiguard.endpoint;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ApiEndpointRepository extends JpaRepository<ApiEndpoint, String> {
    Page<ApiEndpoint> findByWorkspaceId(String workspaceId, Pageable pageable);
    Page<ApiEndpoint> findByWorkspaceIdAndNameContainingIgnoreCase(String workspaceId, String name, Pageable pageable);
    Page<ApiEndpoint> findByWorkspaceIdAndMethodIgnoreCase(String workspaceId, String method, Pageable pageable);
    Page<ApiEndpoint> findByWorkspaceIdAndProjectId(String workspaceId, String projectId, Pageable pageable);
    List<ApiEndpoint> findByWorkspaceId(String workspaceId);
    Optional<ApiEndpoint> findByIdAndWorkspaceId(String id, String workspaceId);
    long countByWorkspaceId(String workspaceId);
    long countByWorkspaceIdAndMonitoringEnabledTrue(String workspaceId);
}
