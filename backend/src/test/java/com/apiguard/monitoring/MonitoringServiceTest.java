package com.apiguard.monitoring;

import com.apiguard.audit.AuditService;
import com.apiguard.common.BadRequestException;
import com.apiguard.common.JsonUtils;
import com.apiguard.common.OutboundHttpResult;
import com.apiguard.common.ResourceNotFoundException;
import com.apiguard.common.SsrfProtectedHttpClient;
import com.apiguard.config.AppProperties;
import com.apiguard.endpoint.ApiEndpoint;
import com.apiguard.endpoint.ApiEndpointRepository;
import com.apiguard.incident.IncidentService;
import com.apiguard.notification.NotificationService;
import com.apiguard.security.UserPrincipal;
import com.apiguard.workspace.WorkspaceAccessService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MonitoringServiceTest {

    @Mock private MonitoringConfigRepository configRepository;
    @Mock private MonitoringResultRepository resultRepository;
    @Mock private ApiEndpointRepository endpointRepository;
    @Mock private SsrfProtectedHttpClient httpClient;
    @Mock private IncidentService incidentService;
    @Mock private NotificationService notificationService;
    @Mock private WorkspaceAccessService accessService;
    @Mock private AuditService auditService;

    private MonitoringService service;
    private UserPrincipal user;

    @BeforeEach
    void setUp() {
        AppProperties props = new AppProperties();
        props.getMonitoring().setDefaultFailureThreshold(3);
        service = new MonitoringService(configRepository, resultRepository, endpointRepository,
                httpClient, incidentService, notificationService, accessService, auditService,
                new JsonUtils(new ObjectMapper()), props);
        user = new UserPrincipal("u-1", "Dev", "dev@apiguardian-demo.internal", "hash", "DEVELOPER", true);
    }

    @Test
    void upsertConfigRejectsInvalidInterval() {
        ApiEndpoint ep = new ApiEndpoint();
        ep.setId("ep-1");
        ep.setWorkspaceId("ws-1");
        when(endpointRepository.findByIdAndWorkspaceId("ep-1", "ws-1")).thenReturn(Optional.of(ep));

        MonitoringDtos.UpsertMonitoringConfigRequest req =
                new MonitoringDtos.UpsertMonitoringConfigRequest("ep-1", "99m", 5000, 200, 3, true);

        BadRequestException ex = assertThrows(BadRequestException.class, () -> service.upsertConfig("ws-1", req, user));
        assertEquals("INVALID_INTERVAL", ex.getCode());
    }

    @Test
    void pauseThrowsWhenConfigMissing() {
        when(configRepository.findByApiEndpointIdAndWorkspaceId("ep-missing", "ws-1")).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> service.pause("ws-1", "ep-missing", user));
    }

    @Test
    void pauseDisablesEndpointMonitoringAndAudits() {
        MonitoringConfig cfg = new MonitoringConfig();
        cfg.setId("cfg-1");
        cfg.setWorkspaceId("ws-1");
        cfg.setApiEndpointId("ep-1");
        cfg.setEnabled(true);
        cfg.setPaused(false);
        ApiEndpoint ep = new ApiEndpoint();
        ep.setId("ep-1");
        ep.setMonitoringEnabled(true);

        when(configRepository.findByApiEndpointIdAndWorkspaceId("ep-1", "ws-1")).thenReturn(Optional.of(cfg));
        when(endpointRepository.findById("ep-1")).thenReturn(Optional.of(ep));
        when(configRepository.save(cfg)).thenReturn(cfg);

        MonitoringDtos.MonitoringConfigResponse res = service.pause("ws-1", "ep-1", user);

        assertTrue(res.paused());
        assertFalse(ep.isMonitoringEnabled());
        verify(auditService).recordSimple(eq("ws-1"), eq("u-1"), eq("MONITORING_PAUSED"), eq("MONITORING_CONFIG"), eq("cfg-1"), anyMap());
    }

    @Test
    void calculateUptimeHandlesZeroAndRoundedPercentage() {
        when(resultRepository.countByApiEndpointId("ep-empty")).thenReturn(0L);
        assertEquals(0.0, service.calculateUptime("ep-empty"));

        when(resultRepository.countByApiEndpointId("ep-1")).thenReturn(3L);
        when(resultRepository.countByApiEndpointIdAndSuccessTrue("ep-1")).thenReturn(2L);
        assertEquals(66.67, service.calculateUptime("ep-1"));
    }

    @Test
    void executeCheckCreatesIncidentAtFailureThresholdAndReleasesLock() {
        MonitoringConfig cfg = new MonitoringConfig();
        cfg.setId("cfg-1");
        cfg.setWorkspaceId("ws-1");
        cfg.setApiEndpointId("ep-1");
        cfg.setIntervalSeconds(60);
        cfg.setExpectedStatus(200);
        cfg.setFailureThreshold(2);
        cfg.setConsecutiveFailures(1);
        cfg.setRunningLock(true);

        ApiEndpoint ep = new ApiEndpoint();
        ep.setId("ep-1");
        ep.setName("Payments");
        ep.setMethod("GET");
        ep.setBaseUrl("https://api.example.internal");
        ep.setPath("/v1/pay");

        when(configRepository.findById("cfg-1")).thenReturn(Optional.of(cfg));
        when(endpointRepository.findById("ep-1")).thenReturn(Optional.of(ep));
        when(httpClient.execute(anyString(), anyString(), anyMap(), anyMap(), any(), anyInt()))
                .thenReturn(new OutboundHttpResult(503, Map.of(), "down", 120L, 4L, false, "https://api.example.internal/v1/pay", null));

        service.executeCheck("cfg-1");

        assertEquals(2, cfg.getConsecutiveFailures());
        assertEquals("DOWN", cfg.getLastStatus());
        assertFalse(cfg.isRunningLock());
        verify(incidentService).createAutomatedIncident(eq("ws-1"), eq("ep-1"), eq("Payments"), anyString(), eq(2));
        verify(configRepository).save(cfg);
    }
}
