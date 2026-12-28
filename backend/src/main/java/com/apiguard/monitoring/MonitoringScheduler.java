package com.apiguard.monitoring;

import com.apiguard.config.AppProperties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;
import java.util.concurrent.Executor;
import java.util.concurrent.atomic.AtomicReference;

@Component
public class MonitoringScheduler {

    private static final Logger log = LoggerFactory.getLogger(MonitoringScheduler.class);

    private final MonitoringConfigRepository configRepository;
    private final MonitoringService monitoringService;
    private final AppProperties properties;
    private final Executor executor;
    private final AtomicReference<Instant> lastDispatchAt = new AtomicReference<>();

    public MonitoringScheduler(MonitoringConfigRepository configRepository,
                               MonitoringService monitoringService,
                               AppProperties properties,
                               @Qualifier("monitoringTaskExecutor") Executor executor) {
        this.configRepository = configRepository;
        this.monitoringService = monitoringService;
        this.properties = properties;
        this.executor = executor;
    }

    @Scheduled(fixedDelayString = "${apiguard.monitoring.dispatch-interval-ms:15000}", initialDelay = 15000)
    public void dispatchDueChecks() {
        if (!properties.getMonitoring().isEnabled()) {
            return;
        }
        Instant now = Instant.now();
        lastDispatchAt.set(now);

        List<MonitoringConfig> dueConfigs = configRepository.findByEnabledTrueAndPausedFalseAndNextRunAtBefore(now);
        for (MonitoringConfig cfg : dueConfigs) {
            if (monitoringService.tryLockConfig(cfg.getId())) {
                String configId = cfg.getId();
                executor.execute(() -> {
                    try {
                        monitoringService.executeCheck(configId);
                    } catch (Exception e) {
                        log.error("Unhandled error executing monitoring check {}", configId, e);
                    }
                });
            }
        }
    }

    public boolean isEnabled() {
        return properties.getMonitoring().isEnabled();
    }

    public Instant getLastDispatchAt() {
        return lastDispatchAt.get();
    }
}
