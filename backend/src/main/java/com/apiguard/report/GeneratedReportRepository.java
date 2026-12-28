package com.apiguard.report;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface GeneratedReportRepository extends JpaRepository<GeneratedReport, String> {
    Page<GeneratedReport> findByWorkspaceIdOrderByCreatedAtDesc(String workspaceId, Pageable pageable);
    Optional<GeneratedReport> findByIdAndWorkspaceId(String id, String workspaceId);
    long countByWorkspaceId(String workspaceId);
}
