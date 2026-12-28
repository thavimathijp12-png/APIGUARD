package com.apiguard.monitoring;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;

public interface MonitoringResultRepository extends JpaRepository<MonitoringResult, String> {
    Page<MonitoringResult> findByWorkspaceIdOrderByCheckedAtDesc(String workspaceId, Pageable pageable);
    Page<MonitoringResult> findByWorkspaceIdAndApiEndpointIdOrderByCheckedAtDesc(String workspaceId, String apiEndpointId, Pageable pageable);
    List<MonitoringResult> findByWorkspaceIdAndCheckedAtAfterOrderByCheckedAtAsc(String workspaceId, Instant after);
    List<MonitoringResult> findByApiEndpointIdAndCheckedAtAfterOrderByCheckedAtAsc(String apiEndpointId, Instant after);
    List<MonitoringResult> findTop30ByWorkspaceIdOrderByCheckedAtDesc(String workspaceId);
    long countByApiEndpointId(String apiEndpointId);
    long countByApiEndpointIdAndSuccessTrue(String apiEndpointId);
}
