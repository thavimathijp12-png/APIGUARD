package com.apiguard.health;

import com.apiguard.monitoring.MonitoringConfigRepository;
import com.apiguard.monitoring.MonitoringScheduler;
import com.apiguard.user.UserRepository;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.sql.DataSource;
import java.lang.management.ManagementFactory;
import java.sql.Connection;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/health")
@Tag(name = "Platform Health", description = "Application health, database connectivity, and scheduler diagnostics")
public class PlatformHealthController {

    private final DataSource dataSource;
    private final MonitoringScheduler monitoringScheduler;
    private final MonitoringConfigRepository monitoringConfigRepository;
    private final UserRepository userRepository;

    public PlatformHealthController(DataSource dataSource,
                                    MonitoringScheduler monitoringScheduler,
                                    MonitoringConfigRepository monitoringConfigRepository,
                                    UserRepository userRepository) {
        this.dataSource = dataSource;
        this.monitoringScheduler = monitoringScheduler;
        this.monitoringConfigRepository = monitoringConfigRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public Map<String, Object> publicHealth() {
        boolean dbUp = checkDatabase();
        Map<String, Object> status = new LinkedHashMap<>();
        status.put("status", dbUp ? "UP" : "DEGRADED");
        status.put("service", "apiguard-backend");
        status.put("database", dbUp ? "UP" : "DOWN");
        status.put("timestamp", Instant.now());
        return status;
    }

    @GetMapping("/diagnostics")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEAD')")
    public Map<String, Object> diagnostics() {
        boolean dbUp = checkDatabase();
        Runtime runtime = Runtime.getRuntime();
        long usedMemMb = (runtime.totalMemory() - runtime.freeMemory()) / (1024 * 1024);
        long maxMemMb = runtime.maxMemory() / (1024 * 1024);

        Map<String, Object> diag = new LinkedHashMap<>();
        diag.put("status", dbUp ? "UP" : "DEGRADED");
        diag.put("database", Map.of("status", dbUp ? "UP" : "DOWN"));
        diag.put("scheduler", Map.of(
                "enabled", monitoringScheduler.isEnabled(),
                "activeMonitoringConfigs", monitoringConfigRepository.countByEnabledTrueAndPausedFalse(),
                "lastDispatchAt", monitoringScheduler.getLastDispatchAt() != null
                        ? monitoringScheduler.getLastDispatchAt().toString() : "never"
        ));
        diag.put("platform", Map.of(
                "activeUsers", userRepository.countByActiveTrue(),
                "uptimeMs", ManagementFactory.getRuntimeMXBean().getUptime(),
                "jvmUsedMemoryMb", usedMemMb,
                "jvmMaxMemoryMb", maxMemMb
        ));
        diag.put("timestamp", Instant.now());
        return diag;
    }

    private boolean checkDatabase() {
        try (Connection conn = dataSource.getConnection()) {
            return conn.isValid(3);
        } catch (Exception e) {
            return false;
        }
    }
}
