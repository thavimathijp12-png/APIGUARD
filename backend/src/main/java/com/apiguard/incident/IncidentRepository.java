package com.apiguard.incident;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface IncidentRepository extends JpaRepository<Incident, String> {
    Page<Incident> findByWorkspaceIdOrderByCreatedAtDesc(String workspaceId, Pageable pageable);
    Page<Incident> findByWorkspaceIdAndStatusIgnoreCaseOrderByCreatedAtDesc(String workspaceId, String status, Pageable pageable);
    Page<Incident> findByWorkspaceIdAndSeverityIgnoreCaseOrderByCreatedAtDesc(String workspaceId, String severity, Pageable pageable);
    List<Incident> findTop10ByWorkspaceIdOrderByCreatedAtDesc(String workspaceId);
    Optional<Incident> findByIdAndWorkspaceId(String id, String workspaceId);
    Optional<Incident> findFirstByWorkspaceIdAndApiEndpointIdAndStatusNot(String workspaceId, String apiEndpointId, String excludedStatus);
    long countByWorkspaceIdAndStatusNot(String workspaceId, String excludedStatus);
    long countByWorkspaceIdAndSeverityIgnoreCaseAndStatusNot(String workspaceId, String severity, String excludedStatus);
    long countByWorkspaceId(String workspaceId);
}
