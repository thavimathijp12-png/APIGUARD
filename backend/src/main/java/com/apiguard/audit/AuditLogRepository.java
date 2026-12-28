package com.apiguard.audit;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AuditLogRepository extends JpaRepository<AuditLog, String> {
    Page<AuditLog> findByWorkspaceIdOrderByCreatedAtDesc(String workspaceId, Pageable pageable);
    Page<AuditLog> findByWorkspaceIdAndActionContainingIgnoreCaseOrderByCreatedAtDesc(String workspaceId, String action, Pageable pageable);
    List<AuditLog> findTop20ByWorkspaceIdOrderByCreatedAtDesc(String workspaceId);
    Page<AuditLog> findAllByOrderByCreatedAtDesc(Pageable pageable);
}
