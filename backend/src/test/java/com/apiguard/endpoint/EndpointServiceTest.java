package com.apiguard.endpoint;

import com.apiguard.audit.AuditService;
import com.apiguard.common.BadRequestException;
import com.apiguard.common.JsonUtils;
import com.apiguard.common.ResourceNotFoundException;
import com.apiguard.project.Project;
import com.apiguard.project.ProjectRepository;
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
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EndpointServiceTest {

    @Mock private ApiEndpointRepository endpointRepository;
    @Mock private ApiEnvironmentRepository environmentRepository;
    @Mock private ProjectRepository projectRepository;
    @Mock private WorkspaceAccessService accessService;
    @Mock private AuditService auditService;

    private EndpointService service;
    private UserPrincipal user;

    @BeforeEach
    void setUp() {
        service = new EndpointService(endpointRepository, environmentRepository, projectRepository,
                accessService, auditService, new JsonUtils(new ObjectMapper()));
        user = new UserPrincipal("u-1", "Dev", "dev@apiguardian-demo.internal", "hash", "DEVELOPER", true);
    }

    @Test
    void createRejectsInvalidUrlScheme() {
        EndpointDtos.CreateApiEndpointRequest req = new EndpointDtos.CreateApiEndpointRequest(
                "Bad URL", null, "GET", "ftp://example.com", "/test",
                null, null, null, null, null, true, 5000, 200, null);

        BadRequestException ex = assertThrows(BadRequestException.class, () -> service.create("ws-1", req, user));
        assertEquals("INVALID_URL", ex.getCode());
        verify(endpointRepository, never()).save(any());
    }

    @Test
    void createRedactsSensitiveHeadersInResponse() {
        when(projectRepository.findByIdAndWorkspaceId("p-1", "ws-1")).thenReturn(Optional.of(new Project()));
        when(endpointRepository.save(any(ApiEndpoint.class))).thenAnswer(inv -> {
            ApiEndpoint e = inv.getArgument(0);
            e.setId("ep-1");
            return e;
        });

        EndpointDtos.CreateApiEndpointRequest req = new EndpointDtos.CreateApiEndpointRequest(
                "  Balance API  ", "Checks balance", "get", "https://api.example.internal", "/v2/balance",
                "p-1", null, Map.of("Authorization", "Bearer secret", "Accept", "application/json"),
                Map.of("currency", "USD"), null, true, null, null, "core");

        EndpointDtos.ApiEndpointResponse res = service.create("ws-1", req, user);

        assertEquals("Balance API", res.name());
        assertEquals("GET", res.method());
        assertEquals(10_000, res.timeoutMs());
        assertEquals(200, res.expectedStatus());
        assertEquals("[REDACTED]", res.headers().get("Authorization"));
        assertEquals("application/json", res.headers().get("Accept"));
        verify(auditService).recordSimple(eq("ws-1"), eq("u-1"), eq("API_REGISTERED"), eq("API_ENDPOINT"), eq("ep-1"), anyMap());
    }

    @Test
    void getThrowsWhenEndpointMissingInWorkspace() {
        when(endpointRepository.findByIdAndWorkspaceId("ep-99", "ws-1")).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> service.get("ws-1", "ep-99", user));
    }

    @Test
    void toggleMonitoringUpdatesFlagAndRecordsAudit() {
        ApiEndpoint ep = new ApiEndpoint();
        ep.setId("ep-1");
        ep.setWorkspaceId("ws-1");
        ep.setName("Balance API");
        ep.setMonitoringEnabled(true);
        when(endpointRepository.findByIdAndWorkspaceId("ep-1", "ws-1")).thenReturn(Optional.of(ep));
        when(endpointRepository.save(ep)).thenReturn(ep);

        EndpointDtos.ApiEndpointResponse res = service.toggleMonitoring("ws-1", "ep-1", false, user);

        assertFalse(res.monitoringEnabled());
        verify(auditService).recordSimple(eq("ws-1"), eq("u-1"), eq("API_MONITORING_DISABLED"), eq("API_ENDPOINT"), eq("ep-1"), anyMap());
    }

    @Test
    void createEnvironmentRedactsSecretLikeVariablesInResponse() {
        when(environmentRepository.save(any(ApiEnvironment.class))).thenAnswer(inv -> {
            ApiEnvironment env = inv.getArgument(0);
            env.setId("env-1");
            return env;
        });

        EndpointDtos.CreateEnvironmentRequest req = new EndpointDtos.CreateEnvironmentRequest(
                "Staging", "https://stg.example.internal", null,
                Map.of("X-Api-Key", "secret-key", "REGION", "us-east-1"), true);

        EndpointDtos.EnvironmentResponse res = service.createEnvironment("ws-1", req, user);

        assertEquals("Staging", res.name());
        assertTrue(res.isDefault());
        assertEquals("[REDACTED]", res.variables().get("X-Api-Key"));
        assertEquals("us-east-1", res.variables().get("REGION"));
    }
}
