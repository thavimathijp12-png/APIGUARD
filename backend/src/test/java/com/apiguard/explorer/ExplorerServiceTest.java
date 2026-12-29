package com.apiguard.explorer;

import com.apiguard.audit.AuditService;
import com.apiguard.common.JsonUtils;
import com.apiguard.common.OutboundHttpResult;
import com.apiguard.common.PagedResponse;
import com.apiguard.common.ResourceNotFoundException;
import com.apiguard.common.SsrfProtectedHttpClient;
import com.apiguard.security.UserPrincipal;
import com.apiguard.workspace.WorkspaceAccessService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ExplorerServiceTest {

    @Mock private ExplorerCollectionRepository collectionRepository;
    @Mock private ExplorerHistoryRepository historyRepository;
    @Mock private SsrfProtectedHttpClient httpClient;
    @Mock private WorkspaceAccessService accessService;
    @Mock private AuditService auditService;

    private ExplorerService service;
    private UserPrincipal user;

    @BeforeEach
    void setUp() {
        service = new ExplorerService(collectionRepository, historyRepository, httpClient,
                accessService, auditService, new JsonUtils(new ObjectMapper()));
        user = new UserPrincipal("u-1", "Dev", "dev@apiguardian-demo.internal", "hash", "DEVELOPER", true);
    }

    @Test
    void executeThrowsWhenCollectionMissingInWorkspace() {
        when(collectionRepository.findByIdAndWorkspaceId("col-missing", "ws-1")).thenReturn(Optional.empty());
        ExplorerDtos.ExecuteRequest req = new ExplorerDtos.ExecuteRequest(
                "GET", "https://api.example.internal/health", Map.of(), Map.of(), null, 3000, "col-missing", "Check", true);

        assertThrows(ResourceNotFoundException.class, () -> service.execute("ws-1", req, user));
        verifyNoInteractions(httpClient);
    }

    @Test
    void executeRedactsSensitiveRequestAndResponseHeadersInHistory() {
        when(httpClient.execute(eq("GET"), eq("https://api.example.internal/health"), anyMap(), anyMap(), isNull(), eq(3000)))
                .thenReturn(new OutboundHttpResult(200,
                        Map.of("Set-Cookie", "sid=abc", "Content-Type", "application/json"),
                        "{\"ok\":true}", 45L, 11L, false, "https://api.example.internal/health", null));
        when(historyRepository.save(any(ExplorerHistory.class))).thenAnswer(inv -> {
            ExplorerHistory h = inv.getArgument(0);
            h.setId("hist-1");
            h.setExecutedAt(Instant.now());
            return h;
        });

        ExplorerDtos.ExecuteRequest req = new ExplorerDtos.ExecuteRequest(
                "get", "  https://api.example.internal/health  ",
                Map.of("Authorization", "Bearer top-secret", "Accept", "application/json"),
                Map.of(), null, 3000, null, "Health", true);

        ExplorerDtos.ExecuteResponse res = service.execute("ws-1", req, user);

        assertEquals("hist-1", res.historyId());
        assertEquals("GET", res.method());
        assertEquals("[REDACTED]", res.responseHeaders().get("Set-Cookie"));
        assertEquals("application/json", res.responseHeaders().get("Content-Type"));

        ArgumentCaptor<ExplorerHistory> captor = ArgumentCaptor.forClass(ExplorerHistory.class);
        verify(historyRepository).save(captor.capture());
        assertFalse(captor.getValue().getHeadersJson().contains("top-secret"));
        assertFalse(captor.getValue().getResponseHeadersJson().contains("sid=abc"));
    }

    @Test
    void executeSkipsSavingHistoryWhenDisabled() {
        when(httpClient.execute(anyString(), anyString(), anyMap(), anyMap(), any(), anyInt()))
                .thenReturn(new OutboundHttpResult(200, Map.of(), "ok", 10L, 2L, false, "https://api.example.internal/ok", null));

        ExplorerDtos.ExecuteRequest req = new ExplorerDtos.ExecuteRequest(
                "GET", "https://api.example.internal/ok", Map.of(), Map.of(), null, 3000, null, "Temp", false);

        ExplorerDtos.ExecuteResponse res = service.execute("ws-1", req, user);

        assertNull(res.historyId());
        verify(historyRepository, never()).save(any());
    }

    @Test
    void listHistoryClampsPageAndSizeAndRedactsHeaders() {
        ExplorerHistory h = new ExplorerHistory();
        h.setId("hist-1");
        h.setWorkspaceId("ws-1");
        h.setMethod("GET");
        h.setUrl("https://api.example.internal/ok");
        h.setHeadersJson("{\"X-Api-Key\":\"raw-key\"}");
        h.setResponseHeadersJson("{\"Set-Cookie\":\"raw-cookie\"}");
        when(historyRepository.findByWorkspaceIdOrderByExecutedAtDesc(eq("ws-1"), eq(PageRequest.of(0, 100))))
                .thenReturn(new PageImpl<>(List.of(h), PageRequest.of(0, 100), 1));

        PagedResponse<ExplorerDtos.HistoryResponse> res = service.listHistory("ws-1", -3, 500, user);

        assertEquals(100, res.getSize());
        assertEquals("[REDACTED]", res.getContent().get(0).headers().get("X-Api-Key"));
        assertEquals("[REDACTED]", res.getContent().get(0).responseHeaders().get("Set-Cookie"));
    }
}
