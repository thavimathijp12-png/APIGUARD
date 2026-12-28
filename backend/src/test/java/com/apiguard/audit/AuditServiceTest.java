package com.apiguard.audit;

import com.apiguard.common.JsonUtils;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuditServiceTest {

    @Mock private AuditLogRepository auditLogRepository;
    private AuditService auditService;

    @BeforeEach
    void setUp() {
        auditService = new AuditService(auditLogRepository, new JsonUtils(new ObjectMapper()));
    }

    @Test
    void record_redactsSensitiveKeysAndTruncatesLongMetadata() {
        String longAgent = "A".repeat(600);
        auditService.record(
                "ws-1", "u-1", "API_CREATED", "API_ENDPOINT", "ep-1",
                Map.of("name", "Orders API", "apiKey", "sk-secret-123", "authorization", "Bearer tok"),
                "127.0.0.1", longAgent
        );

        ArgumentCaptor<AuditLog> captor = ArgumentCaptor.forClass(AuditLog.class);
        verify(auditLogRepository).save(captor.capture());
        AuditLog saved = captor.getValue();

        assertEquals("ws-1", saved.getWorkspaceId());
        assertEquals("API_CREATED", saved.getAction());
        assertFalse(saved.getDetailsJson().contains("sk-secret-123"));
        assertFalse(saved.getDetailsJson().contains("Bearer tok"));
        assertTrue(saved.getDetailsJson().contains("Orders API"));
        assertTrue(saved.getUserAgent().length() < longAgent.length());
        assertTrue(saved.getUserAgent().startsWith("A".repeat(500)));
    }

    @Test
    void listForWorkspace_withActionFilter_usesFilteredQuery() {
        AuditLog log = new AuditLog();
        log.setId("a-1");
        log.setWorkspaceId("ws-1");
        log.setAction("PROJECT_CREATED");
        var pageable = PageRequest.of(0, 10);
        when(auditLogRepository.findByWorkspaceIdAndActionContainingIgnoreCaseOrderByCreatedAtDesc("ws-1", "PROJECT", pageable))
                .thenReturn(new PageImpl<>(List.of(log)));

        var page = auditService.listForWorkspace("ws-1", "  PROJECT  ", pageable);
        assertEquals(1, page.getContent().size());
        assertEquals("PROJECT_CREATED", page.getContent().get(0).action());
    }
}
