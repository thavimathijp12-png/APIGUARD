package com.apiguard.audit;

import com.apiguard.common.JsonUtils;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuditServiceTest {

    @Mock private AuditLogRepository auditLogRepository;

    private AuditService service;
    private JsonUtils jsonUtils;

    @BeforeEach
    void setUp() {
        jsonUtils = new JsonUtils(new ObjectMapper());
        service = new AuditService(auditLogRepository, jsonUtils);
    }

    @Test
    void recordRedactsSensitiveFieldsAndTruncatesMetadata() {
        String longAgent = "A".repeat(600);
        service.record("ws-1", "u-1", "LOGIN", "USER", "u-1",
                Map.of("username", "demo", "password", "secret-123"), "192.0.2.1", longAgent);

        ArgumentCaptor<AuditLog> captor = ArgumentCaptor.forClass(AuditLog.class);
        verify(auditLogRepository).save(captor.capture());

        AuditLog saved = captor.getValue();
        assertEquals("ws-1", saved.getWorkspaceId());
        assertEquals("LOGIN", saved.getAction());
        assertTrue(saved.getDetailsJson().contains("demo"));
        assertFalse(saved.getDetailsJson().contains("secret-123"));
        assertTrue(saved.getUserAgent().endsWith("...[truncated]"));
        assertTrue(saved.getUserAgent().length() < longAgent.length());
    }

    @Test
    void recordSimpleLeavesDetailsNullWhenEmpty() {
        service.recordSimple("ws-1", "u-1", "LOGOUT", "USER", "u-1", Map.of());

        ArgumentCaptor<AuditLog> captor = ArgumentCaptor.forClass(AuditLog.class);
        verify(auditLogRepository).save(captor.capture());
        assertNull(captor.getValue().getDetailsJson());
        assertNull(captor.getValue().getIpAddress());
    }

    @Test
    void listForWorkspaceUsesActionFilterWhenProvided() {
        AuditLog log = new AuditLog();
        log.setId("a-1");
        log.setWorkspaceId("ws-1");
        log.setAction("PROJECT_CREATED");
        log.setDetailsJson("{\"name\":\"Core\"}");
        PageRequest pr = PageRequest.of(0, 10);

        when(auditLogRepository.findByWorkspaceIdAndActionContainingIgnoreCaseOrderByCreatedAtDesc(
                eq("ws-1"), eq("project"), eq(pr)))
                .thenReturn(new PageImpl<>(List.of(log), pr, 1));

        Page<AuditService.AuditLogResponse> res = service.listForWorkspace("ws-1", "  project  ", pr);

        assertEquals(1, res.getTotalElements());
        assertEquals("Core", res.getContent().get(0).details().get("name"));
    }

    @Test
    void listForWorkspaceUsesUnfilteredQueryWhenBlank() {
        PageRequest pr = PageRequest.of(0, 10);
        when(auditLogRepository.findByWorkspaceIdOrderByCreatedAtDesc("ws-1", pr))
                .thenReturn(new PageImpl<>(List.of(), pr, 0));

        Page<AuditService.AuditLogResponse> res = service.listForWorkspace("ws-1", "   ", pr);

        assertTrue(res.isEmpty());
        verify(auditLogRepository).findByWorkspaceIdOrderByCreatedAtDesc("ws-1", pr);
    }

    @Test
    void recentForWorkspaceReturnsMappedLogs() {
        AuditLog log = new AuditLog();
        log.setId("a-2");
        log.setWorkspaceId("ws-1");
        log.setAction("API_CREATED");
        when(auditLogRepository.findTop20ByWorkspaceIdOrderByCreatedAtDesc("ws-1")).thenReturn(List.of(log));

        List<AuditService.AuditLogResponse> res = service.recentForWorkspace("ws-1");

        assertEquals(1, res.size());
        assertEquals("API_CREATED", res.get(0).action());
    }
}
