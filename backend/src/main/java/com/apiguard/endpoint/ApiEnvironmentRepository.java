package com.apiguard.endpoint;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ApiEnvironmentRepository extends JpaRepository<ApiEnvironment, String> {
    List<ApiEnvironment> findByWorkspaceIdOrderByNameAsc(String workspaceId);
    Optional<ApiEnvironment> findByIdAndWorkspaceId(String id, String workspaceId);
}
