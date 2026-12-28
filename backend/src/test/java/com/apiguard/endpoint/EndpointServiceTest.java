package com.apiguard.endpoint;

import com.apiguard.audit.AuditService;
import com.apiguard.common.BadRequestException;
import com.apiguard.common.JsonUtils;
import com.apiguard.common.ResourceNotFoundException;
import com.apiguard.project.ProjectRepository;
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
class EndpointServiceTest {

    @Mock private ApiEndpointRepository endpointRepository;
    @Mock private ApiEnvironmentRepository environmentRepository;
    @Mock private ProjectRepository projectRepository;
    @Mock private WorkspaceAccessService accessService;
    @Mock private AuditService auditService;

    private EndpointService endpointService;
    private UserPrincipal user;

    @BeforeEach
    void setUp() {
        endpointService = new EndpointService(
                endpointRepository, environmentRepository, projectRepository,
                accessService, auditService, new JsonUtils(new ObjectMapper())
        );
        user = new UserPrincipal("u-1", "Dev", "dev@apiguard.io", "hash", RoleName.DEVELOPER.name(), true);
    }

    @Test
    void create_invalidUrlScheme_throwsBadRequest() {
        var req = new EndpointDtos.CreateApiEndpointRequest(
                "Bad EP", "desc", "GET", "ftp://example.com", "/v1",
                null, null, null, null, null, false, 5000, 200, null
        );
        assertThrows(BadRequestException.class, () -> endpointService.create("ws-1", req, user));
        verify(endpointRepository, never()).save(any());
    }

    @Test
    void create_validEndpoint_normalizesMethodAndRedactsSensitiveHeaders() {
        var req = new EndpointDtos.CreateApiEndpointRequest(
                "Orders API", "desc", "post", "https://api.example.com", "/orders",
                null, null, Map.of("Authorization", "Bearer top-secret", "Accept", "application/json"),
                null, "{}", true, null, null, null
        );
        when(endpointRepository.save(any(ApiEndpoint.class))).thenAnswer(inv -> {
            ApiEndpoint ep = inv.getArgument(0);
            ep.setId("ep-1");
            return ep;
        });

        var res = endpointService.create("ws-1", req, user);

        assertEquals("POST", res.method());
        assertEquals(10_000, res.timeoutMs());
        assertEquals(200, res.expectedStatus());
        assertNotEquals("Bearer top-secret", res.headers().get("Authorization"));
        assertEquals("application/json", res.headers().get("Accept"));
    }

    @Test
    void get_missingEndpoint_throwsNotFound() {
        when(endpointRepository.findByIdAndWorkspaceId("missing", "ws-1")).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> endpointService.get("ws-1", "missing", user));
    }

    @Test
    void toggleMonitoring_updatesFlagAndAudits() {
        ApiEndpoint ep = new ApiEndpoint();
        ep.setId("ep-2");
        ep.setWorkspaceId("ws-1");
        ep.setName("Health");
        ep.setMonitoringEnabled(false);
        when(endpointRepository.findByIdAndWorkspaceId("ep-2", "ws-1")).thenReturn(Optional.of(ep));
        when(endpointRepository.save(ep)).thenReturn(ep);

        var res = endpointService.toggleMonitoring("ws-1", "ep-2", true, user);

        assertTrue(res.monitoringEnabled());
        verify(auditService).recordSimple(eq("ws-1"), eq("u-1"), eq("API_MONITORING_ENABLED"), eq("API_ENDPOINT"), eq("ep-2"), anyMap());
    }
}
