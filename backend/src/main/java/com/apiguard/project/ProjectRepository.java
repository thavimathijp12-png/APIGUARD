package com.apiguard.project;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProjectRepository extends JpaRepository<Project, String> {
    List<Project> findByWorkspaceIdOrderByCreatedAtDesc(String workspaceId);
    Optional<Project> findByIdAndWorkspaceId(String id, String workspaceId);
    boolean existsByWorkspaceIdAndSlug(String workspaceId, String slug);
    long countByWorkspaceId(String workspaceId);
}
