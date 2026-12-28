package com.apiguard.monitoring;

import com.apiguard.audit.AuditService;
import com.apiguard.common.BadRequestException;
import com.apiguard.common.JsonUtils;
import com.apiguard.common.OutboundHttpResult;
import com.apiguard.common.SsrfProtectedHttpClient;
import com.apiguard.config.AppProperties;
import com.apiguard.endpoint.ApiEndpoint;
import com.apiguard.endpoint.ApiEndpointRepository;
import com.apiguard.incident.IncidentService;
import com.apiguard.notification.NotificationService;
import com.apiguard.security.RoleName;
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
import static org.mockito.ArgumentMatchers.any;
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

    private MonitoringService monitoringService;
    private UserPrincipal user;

    @BeforeEach
    void setUp() {
        monitoringService = new MonitoringService(
                configRepository, resultRepository, endpointRepository, httpClient,
                incidentService, notificationService, accessService, auditService,
                new JsonUtils(new ObjectMapper()), new AppProperties()
        );
        user = new UserPrincipal("u-1", "Dev", "dev@apiguard.io", "hash", RoleName.DEVELOPER.name(), true);
    }

    @Test
    void upsertConfig_invalidInterval_throwsBadRequest() {
        ApiEndpoint ep = new ApiEndpoint();
        ep.setId("ep-1");
        ep.setWorkspaceId("ws-1");
        when(endpointRepository.findByIdAndWorkspaceId("ep-1", "ws-1")).thenReturn(Optional.of(ep));

        var req = new MonitoringDtos.UpsertMonitoringConfigRequest("ep-1", "99y", 5000, 200, 3, true);
        assertThrows(BadRequestException.class, () -> monitoringService.upsertConfig("ws-1", req, user));
    }

    @Test
    void pauseAndResume_updatesPausedFlagAndEndpoint() {
        MonitoringConfig cfg = new MonitoringConfig();
        cfg.setId("mc-1");
        cfg.setWorkspaceId("ws-1");
        cfg.setApiEndpointId("ep-1");
        cfg.setEnabled(true);
        cfg.setPaused(false);
        ApiEndpoint ep = new ApiEndpoint();
        ep.setId("ep-1");
        ep.setName("Orders");
        when(configRepository.findByApiEndpointIdAndWorkspaceId("ep-1", "ws-1")).thenReturn(Optional.of(cfg));
        when(endpointRepository.findById("ep-1")).thenReturn(Optional.of(ep));
        when(configRepository.save(cfg)).thenReturn(cfg);

        var paused = monitoringService.pause("ws-1", "ep-1", user);
        assertTrue(paused.paused());
        assertFalse(ep.isMonitoringEnabled());

        var resumed = monitoringService.resume("ws-1", "ep-1", user);
        assertFalse(resumed.paused());
        assertTrue(ep.isMonitoringEnabled());
    }

    @Test
    void executeCheck_reachesFailureThreshold_triggersAutomatedIncident() {
        MonitoringConfig cfg = new MonitoringConfig();
        cfg.setId("mc-1");
        cfg.setWorkspaceId("ws-1");
        cfg.setApiEndpointId("ep-1");
        cfg.setExpectedStatus(200);
        cfg.setFailureThreshold(2);
        cfg.setConsecutiveFailures(1);
        cfg.setIntervalSeconds(60);
        cfg.setTimeoutMs(5000);
        ApiEndpoint ep = new ApiEndpoint();
        ep.setId("ep-1");
        ep.setName("Checkout");
        ep.setMethod("GET");
        ep.setBaseUrl("https://api.example.com");
        ep.setPath("/health");

        when(configRepository.findById("mc-1")).thenReturn(Optional.of(cfg));
        when(endpointRepository.findById("ep-1")).thenReturn(Optional.of(ep));
        when(httpClient.execute(any(), any(), any(), any(), any(), anyInt()))
                .thenReturn(new OutboundHttpResult(500, Map.of(), "err", 120, 3, false, "https://api.example.com/health", null));

        monitoringService.executeCheck("mc-1");

        assertEquals(2, cfg.getConsecutiveFailures());
        assertEquals("DOWN", cfg.getLastStatus());
        assertFalse(cfg.isRunningLock());
        verify(incidentService).createAutomatedIncident(eq("ws-1"), eq("ep-1"), eq("Checkout"), anyString(), eq(2));
    }

    @Test
    void calculateUptime_computesPercentage() {
        when(resultRepository.countByApiEndpointId("ep-1")).thenReturn(0L);
        assertEquals(0.0, monitoringService.calculateUptime("ep-1"));

        when(resultRepository.countByApiEndpointId("ep-1")).thenReturn(4L);
        when(resultRepository.countByApiEndpointIdAndSuccessTrue("ep-1")).thenReturn(3L);
        assertEquals(75.0, monitoringService.calculateUptime("ep-1"));
    }
}
