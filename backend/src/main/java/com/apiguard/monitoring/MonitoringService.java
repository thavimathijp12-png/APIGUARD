package com.apiguard.monitoring;

import com.apiguard.audit.AuditService;
import com.apiguard.common.BadRequestException;
import com.apiguard.common.JsonUtils;
import com.apiguard.common.OutboundHttpResult;
import com.apiguard.common.PagedResponse;
import com.apiguard.common.ResourceNotFoundException;
import com.apiguard.common.SensitiveDataRedactor;
import com.apiguard.common.SsrfProtectedHttpClient;
import com.apiguard.config.AppProperties;
import com.apiguard.endpoint.ApiEndpoint;
import com.apiguard.endpoint.ApiEndpointRepository;
import com.apiguard.incident.IncidentService;
import com.apiguard.notification.NotificationService;
import com.apiguard.security.RoleName;
import com.apiguard.security.UserPrincipal;
import com.apiguard.workspace.WorkspaceAccessService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@Service
public class MonitoringService {

    private static final Logger log = LoggerFactory.getLogger(MonitoringService.class);

    private final MonitoringConfigRepository configRepository;
    private final MonitoringResultRepository resultRepository;
    private final ApiEndpointRepository endpointRepository;
    private final SsrfProtectedHttpClient httpClient;
    private final IncidentService incidentService;
    private final NotificationService notificationService;
    private final WorkspaceAccessService accessService;
    private final AuditService auditService;
    private final JsonUtils jsonUtils;
    private final AppProperties properties;

    public MonitoringService(MonitoringConfigRepository configRepository,
                             MonitoringResultRepository resultRepository,
                             ApiEndpointRepository endpointRepository,
                             SsrfProtectedHttpClient httpClient,
                             IncidentService incidentService,
                             NotificationService notificationService,
                             WorkspaceAccessService accessService,
                             AuditService auditService,
                             JsonUtils jsonUtils,
                             AppProperties properties) {
        this.configRepository = configRepository;
        this.resultRepository = resultRepository;
        this.endpointRepository = endpointRepository;
        this.httpClient = httpClient;
        this.incidentService = incidentService;
        this.notificationService = notificationService;
        this.accessService = accessService;
        this.auditService = auditService;
        this.jsonUtils = jsonUtils;
        this.properties = properties;
    }

    @Transactional
    public MonitoringDtos.MonitoringConfigResponse upsertConfig(String workspaceId,
                                                                MonitoringDtos.UpsertMonitoringConfigRequest req,
                                                                UserPrincipal user) {
        accessService.requireRole(workspaceId, user, RoleName.ADMIN, RoleName.TEAM_LEAD, RoleName.DEVELOPER);
        ApiEndpoint endpoint = endpointRepository.findByIdAndWorkspaceId(req.apiEndpointId().trim(), workspaceId)
                .orElseThrow(() -> new ResourceNotFoundException("ApiEndpoint", req.apiEndpointId()));

        MonitoringInterval interval;
        try {
            interval = MonitoringInterval.fromCode(req.interval());
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("INVALID_INTERVAL", e.getMessage());
        }

        MonitoringConfig cfg = configRepository.findByApiEndpointIdAndWorkspaceId(endpoint.getId(), workspaceId)
                .orElseGet(() -> {
                    MonitoringConfig created = new MonitoringConfig();
                    created.setWorkspaceId(workspaceId);
                    created.setApiEndpointId(endpoint.getId());
                    created.setNextRunAt(Instant.now());
                    return created;
                });

        cfg.setIntervalCode(interval.getCode());
        cfg.setIntervalSeconds(interval.getSeconds());
        cfg.setTimeoutMs(req.timeoutMs() != null ? req.timeoutMs() : endpoint.getTimeoutMs());
        cfg.setExpectedStatus(req.expectedStatus() != null ? req.expectedStatus() : endpoint.getExpectedStatus());
        cfg.setFailureThreshold(req.failureThreshold() != null
                ? req.failureThreshold()
                : properties.getMonitoring().getDefaultFailureThreshold());
        cfg.setEnabled(req.enabled() == null || req.enabled());
        cfg.setNextRunAt(Instant.now().plusSeconds(interval.getSeconds()));

        endpoint.setMonitoringEnabled(cfg.isEnabled() && !cfg.isPaused());
        endpointRepository.save(endpoint);

        MonitoringConfig saved = configRepository.save(cfg);
        auditService.recordSimple(workspaceId, user.getId(), "MONITORING_CONFIG_SAVED", "MONITORING_CONFIG",
                saved.getId(), Map.of("endpointId", endpoint.getId(), "interval", interval.getCode()));
        return toConfigResponse(saved, endpoint);
    }

    @Transactional(readOnly = true)
    public List<MonitoringDtos.MonitoringConfigResponse> listMonitoredApis(String workspaceId, UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        return configRepository.findByWorkspaceIdOrderByCreatedAtDesc(workspaceId).stream()
                .map(cfg -> {
                    ApiEndpoint ep = endpointRepository.findById(cfg.getApiEndpointId()).orElse(null);
                    return toConfigResponse(cfg, ep);
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public List<MonitoringDtos.MonitoringScheduleResponse> listSchedules(String workspaceId, UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        return configRepository.findByWorkspaceIdOrderByCreatedAtDesc(workspaceId).stream()
                .map(cfg -> {
                    String apiName = endpointRepository.findById(cfg.getApiEndpointId())
                            .map(ApiEndpoint::getName).orElse("(deleted)");
                    return new MonitoringDtos.MonitoringScheduleResponse(
                            cfg.getId(), cfg.getApiEndpointId(), apiName, cfg.getIntervalCode(),
                            cfg.getIntervalSeconds(), cfg.isEnabled(), cfg.isPaused(),
                            cfg.getLastCheckedAt(), cfg.getNextRunAt()
                    );
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public PagedResponse<MonitoringDtos.MonitoringResultResponse> history(String workspaceId, String apiEndpointId,
                                                                          int page, int size, UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        int safeSize = Math.min(Math.max(size, 1), 100);
        PageRequest pr = PageRequest.of(Math.max(page, 0), safeSize);
        Page<MonitoringResult> resultPage = (apiEndpointId != null && !apiEndpointId.isBlank())
                ? resultRepository.findByWorkspaceIdAndApiEndpointIdOrderByCheckedAtDesc(workspaceId, apiEndpointId.trim(), pr)
                : resultRepository.findByWorkspaceIdOrderByCheckedAtDesc(workspaceId, pr);
        return PagedResponse.from(resultPage.map(this::toResultResponse));
    }

    @Transactional
    public MonitoringDtos.MonitoringConfigResponse pause(String workspaceId, String apiEndpointId, UserPrincipal user) {
        return setPaused(workspaceId, apiEndpointId, true, user);
    }

    @Transactional
    public MonitoringDtos.MonitoringConfigResponse resume(String workspaceId, String apiEndpointId, UserPrincipal user) {
        return setPaused(workspaceId, apiEndpointId, false, user);
    }

    private MonitoringDtos.MonitoringConfigResponse setPaused(String workspaceId, String apiEndpointId,
                                                              boolean paused, UserPrincipal user) {
        accessService.requireRole(workspaceId, user, RoleName.ADMIN, RoleName.TEAM_LEAD, RoleName.DEVELOPER);
        MonitoringConfig cfg = configRepository.findByApiEndpointIdAndWorkspaceId(apiEndpointId, workspaceId)
                .orElseThrow(() -> new ResourceNotFoundException("MonitoringConfig for API", apiEndpointId));
        cfg.setPaused(paused);
        if (!paused) {
            cfg.setNextRunAt(Instant.now());
        }
        ApiEndpoint ep = endpointRepository.findById(apiEndpointId).orElse(null);
        if (ep != null) {
            ep.setMonitoringEnabled(cfg.isEnabled() && !paused);
            endpointRepository.save(ep);
        }
        MonitoringConfig saved = configRepository.save(cfg);
        auditService.recordSimple(workspaceId, user.getId(), paused ? "MONITORING_PAUSED" : "MONITORING_RESUMED",
                "MONITORING_CONFIG", saved.getId(), Map.of("endpointId", apiEndpointId));
        return toConfigResponse(saved, ep);
    }

    @Transactional
    public boolean tryLockConfig(String configId) {
        Instant now = Instant.now();
        Instant staleBefore = now.minusSeconds(120);
        return configRepository.tryAcquireLock(configId, now, staleBefore) == 1;
    }

    @Transactional
    public void executeCheck(String configId) {
        MonitoringConfig cfg = configRepository.findById(configId).orElse(null);
        if (cfg == null) return;

        try {
            ApiEndpoint ep = endpointRepository.findById(cfg.getApiEndpointId()).orElse(null);
            if (ep == null) {
                cfg.setEnabled(false);
                return;
            }

            OutboundHttpResult result = httpClient.execute(
                    ep.getMethod(),
                    ep.getFullUrl(),
                    jsonUtils.toStringMap(ep.getHeadersJson()),
                    jsonUtils.toStringMap(ep.getQueryParamsJson()),
                    ep.getRequestBodySample(),
                    cfg.getTimeoutMs()
            );

            boolean success = !result.isNetworkError() && result.statusCode() == cfg.getExpectedStatus();
            String errorMsg = success ? null
                    : (result.errorMessage() != null
                    ? result.errorMessage()
                    : "Expected HTTP " + cfg.getExpectedStatus() + " but received HTTP " + result.statusCode());

            MonitoringResult record = new MonitoringResult();
            record.setWorkspaceId(cfg.getWorkspaceId());
            record.setMonitoringConfigId(cfg.getId());
            record.setApiEndpointId(cfg.getApiEndpointId());
            record.setStatusCode(result.statusCode() > 0 ? result.statusCode() : null);
            record.setResponseTimeMs(result.responseTimeMs());
            record.setSuccess(success);
            record.setErrorMessage(SensitiveDataRedactor.truncate(errorMsg, 1000));
            record.setResponseSizeBytes(result.responseSizeBytes());
            resultRepository.save(record);

            Instant now = Instant.now();
            cfg.setLastCheckedAt(now);
            cfg.setNextRunAt(now.plusSeconds(cfg.getIntervalSeconds()));
            cfg.setLastResponseTimeMs(result.responseTimeMs());

            if (success) {
                if ("DOWN".equals(cfg.getLastStatus())) {
                    notificationService.notifyWorkspaceMembers(
                            cfg.getWorkspaceId(), "MONITORING_RECOVERED",
                            "API Recovered: " + ep.getName(),
                            ep.getName() + " returned HTTP " + result.statusCode() + " in " + result.responseTimeMs() + "ms.",
                            "API_ENDPOINT", ep.getId()
                    );
                }
                cfg.setConsecutiveFailures(0);
                cfg.setLastStatus("HEALTHY");
            } else {
                int failures = cfg.getConsecutiveFailures() + 1;
                cfg.setConsecutiveFailures(failures);
                cfg.setLastStatus("DOWN");
                if (failures >= cfg.getFailureThreshold()) {
                    incidentService.createAutomatedIncident(
                            cfg.getWorkspaceId(), ep.getId(), ep.getName(), errorMsg, failures
                    );
                }
            }
        } catch (Exception ex) {
            log.warn("Monitoring check failed for config {}: {}", configId, ex.getMessage());
            cfg.setLastCheckedAt(Instant.now());
            cfg.setNextRunAt(Instant.now().plusSeconds(cfg.getIntervalSeconds()));
            cfg.setLastStatus("DOWN");
            cfg.setConsecutiveFailures(cfg.getConsecutiveFailures() + 1);
        } finally {
            cfg.setRunningLock(false);
            cfg.setLockAcquiredAt(null);
            configRepository.save(cfg);
        }
    }

    public double calculateUptime(String apiEndpointId) {
        long total = resultRepository.countByApiEndpointId(apiEndpointId);
        if (total == 0) return 0.0;
        long ok = resultRepository.countByApiEndpointIdAndSuccessTrue(apiEndpointId);
        return Math.round((ok * 10000.0) / total) / 100.0;
    }

    private MonitoringDtos.MonitoringConfigResponse toConfigResponse(MonitoringConfig cfg, ApiEndpoint ep) {
        return new MonitoringDtos.MonitoringConfigResponse(
                cfg.getId(),
                cfg.getWorkspaceId(),
                cfg.getApiEndpointId(),
                ep != null ? ep.getName() : "(deleted)",
                ep != null ? ep.getMethod() : null,
                ep != null ? ep.getFullUrl() : null,
                cfg.getIntervalCode(),
                cfg.getIntervalSeconds(),
                cfg.getTimeoutMs(),
                cfg.getExpectedStatus(),
                cfg.getFailureThreshold(),
                cfg.getConsecutiveFailures(),
                cfg.isEnabled(),
                cfg.isPaused(),
                cfg.getLastStatus(),
                cfg.getLastResponseTimeMs(),
                calculateUptime(cfg.getApiEndpointId()),
                cfg.getLastCheckedAt(),
                cfg.getNextRunAt()
        );
    }

    private MonitoringDtos.MonitoringResultResponse toResultResponse(MonitoringResult r) {
        return new MonitoringDtos.MonitoringResultResponse(
                r.getId(), r.getWorkspaceId(), r.getMonitoringConfigId(), r.getApiEndpointId(),
                r.getStatusCode(), r.getResponseTimeMs(), r.isSuccess(), r.getErrorMessage(),
                r.getResponseSizeBytes(), r.getCheckedAt()
        );
    }
}
