package com.apiguard.explorer;

import com.apiguard.audit.AuditService;
import com.apiguard.common.BadRequestException;
import com.apiguard.common.JsonUtils;
import com.apiguard.common.OutboundHttpResult;
import com.apiguard.common.ResourceNotFoundException;
import com.apiguard.common.SsrfProtectedHttpClient;
import com.apiguard.security.RoleName;
import com.apiguard.security.UserPrincipal;
import com.apiguard.workspace.WorkspaceAccessService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ExplorerServiceTest {

    @Mock private ExplorerCollectionRepository collectionRepository;
    @Mock private ExplorerHistoryRepository historyRepository;
    @Mock private SsrfProtectedHttpClient httpClient;
    @Mock private WorkspaceAccessService accessService;
    @Mock private AuditService auditService;

    private ExplorerService explorerService;
    private UserPrincipal user;

    @BeforeEach
    void setUp() {
        explorerService = new ExplorerService(
                collectionRepository, historyRepository, httpClient,
                accessService, auditService, new JsonUtils(new ObjectMapper())
        );
        user = new UserPrincipal("u-1", "Dev", "dev@apiguard.io", "hash", RoleName.DEVELOPER.name(), true);
    }

    @Test
    void execute_ssrfBlocked_propagatesBadRequestAndDoesNotSaveHistory() {
        var req = new ExplorerDtos.ExecuteRequest(
                "GET", "http://169.254.169.254/latest/meta-data/",
                null, null, null, 5000, null, "Internal Metadata", true
        );
        when(httpClient.execute(eq("GET"), eq("http://169.254.169.254/latest/meta-data/"), any(), any(), any(), any()))
                .thenThrow(new BadRequestException("SSRF_BLOCKED", "Target host is blocked"));

        assertThrows(BadRequestException.class, () -> explorerService.execute("ws-1", req, user));
        verify(historyRepository, never()).save(any());
    }

    @Test
    void execute_redactsSensitiveRequestAndResponseHeadersInHistory() {
        var req = new ExplorerDtos.ExecuteRequest(
                "get", "https://api.example.com/me",
                Map.of("Authorization", "Bearer req-secret", "Accept", "application/json"),
                null, null, 5000, null, "Auth Call", true
        );
        when(httpClient.execute(eq("GET"), eq("https://api.example.com/me"), any(), any(), any(), eq(5000)))
                .thenReturn(new OutboundHttpResult(
                        200,
                        Map.of("Set-Cookie", "session=resp-secret", "Content-Type", "application/json"),
                        "{\"ok\":true}", 42, 11, false, "https://api.example.com/me", null
                ));
        when(historyRepository.save(any(ExplorerHistory.class))).thenAnswer(inv -> {
            ExplorerHistory h = inv.getArgument(0);
            h.setId("h-1");
            return h;
        });

        var res = explorerService.execute("ws-1", req, user);

        assertEquals("h-1", res.historyId());
        assertEquals("GET", res.method());
        assertNotEquals("session=resp-secret", res.responseHeaders().get("Set-Cookie"));
        ArgumentCaptor<ExplorerHistory> captor = ArgumentCaptor.forClass(ExplorerHistory.class);
        verify(historyRepository).save(captor.capture());
        assertFalse(captor.getValue().getHeadersJson().contains("req-secret"));
        assertFalse(captor.getValue().getResponseHeadersJson().contains("resp-secret"));
    }

    @Test
    void execute_missingCollection_throwsNotFound() {
        var req = new ExplorerDtos.ExecuteRequest(
                "GET", "https://api.example.com/ping",
                null, null, null, 5000, "missing-col", "Test", true
        );
        when(collectionRepository.findByIdAndWorkspaceId("missing-col", "ws-1")).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> explorerService.execute("ws-1", req, user));
        verify(httpClient, never()).execute(any(), any(), any(), any(), any(), any());
    }
}
