package com.apiguard.monitoring;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface MonitoringConfigRepository extends JpaRepository<MonitoringConfig, String> {
    List<MonitoringConfig> findByWorkspaceIdOrderByCreatedAtDesc(String workspaceId);
    Optional<MonitoringConfig> findByApiEndpointIdAndWorkspaceId(String apiEndpointId, String workspaceId);
    Optional<MonitoringConfig> findByIdAndWorkspaceId(String id, String workspaceId);
    List<MonitoringConfig> findByEnabledTrueAndPausedFalseAndNextRunAtBefore(Instant now);
    long countByWorkspaceIdAndEnabledTrueAndPausedFalse(String workspaceId);
    long countByWorkspaceIdAndLastStatus(String workspaceId, String status);
    long countByEnabledTrueAndPausedFalse();

    @Modifying
    @Query("UPDATE MonitoringConfig c SET c.runningLock = true, c.lockAcquiredAt = :now " +
           "WHERE c.id = :id AND (c.runningLock = false OR c.lockAcquiredAt < :staleBefore)")
    int tryAcquireLock(@Param("id") String id, @Param("now") Instant now, @Param("staleBefore") Instant staleBefore);
}
