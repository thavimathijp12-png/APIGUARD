package com.apiguard.audit;

import com.apiguard.common.JsonUtils;
import com.apiguard.common.SensitiveDataRedactor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@Service
public class AuditService {

    private final AuditLogRepository auditLogRepository;
    private final JsonUtils jsonUtils;

    public AuditService(AuditLogRepository auditLogRepository, JsonUtils jsonUtils) {
        this.auditLogRepository = auditLogRepository;
        this.jsonUtils = jsonUtils;
    }

    @Transactional
    public void record(String workspaceId, String userId, String action,
                       String resourceType, String resourceId,
                       Map<String, Object> details, String ipAddress, String userAgent) {
        AuditLog log = new AuditLog();
        log.setWorkspaceId(workspaceId);
        log.setUserId(userId);
        log.setAction(action);
        log.setResourceType(resourceType);
        log.setResourceId(resourceId);
        if (details != null && !details.isEmpty()) {
            log.setDetailsJson(jsonUtils.toJson(SensitiveDataRedactor.redactMap(details)));
        }
        log.setIpAddress(SensitiveDataRedactor.truncate(ipAddress, 64));
        log.setUserAgent(SensitiveDataRedactor.truncate(userAgent, 500));
        auditLogRepository.save(log);
    }

    @Transactional
    public void recordSimple(String workspaceId, String userId, String action,
                             String resourceType, String resourceId, Map<String, Object> details) {
        record(workspaceId, userId, action, resourceType, resourceId, details, null, null);
    }

    @Transactional(readOnly = true)
    public Page<AuditLogResponse> listForWorkspace(String workspaceId, String actionFilter, Pageable pageable) {
        Page<AuditLog> page = (actionFilter != null && !actionFilter.isBlank())
                ? auditLogRepository.findByWorkspaceIdAndActionContainingIgnoreCaseOrderByCreatedAtDesc(workspaceId, actionFilter.trim(), pageable)
                : auditLogRepository.findByWorkspaceIdOrderByCreatedAtDesc(workspaceId, pageable);
        return page.map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public List<AuditLogResponse> recentForWorkspace(String workspaceId) {
        return auditLogRepository.findTop20ByWorkspaceIdOrderByCreatedAtDesc(workspaceId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private AuditLogResponse toResponse(AuditLog log) {
        return new AuditLogResponse(
                log.getId(),
                log.getWorkspaceId(),
                log.getUserId(),
                log.getAction(),
                log.getResourceType(),
                log.getResourceId(),
                jsonUtils.toObjectMap(log.getDetailsJson()),
                log.getIpAddress(),
                log.getCreatedAt()
        );
    }

    public record AuditLogResponse(
            String id,
            String workspaceId,
            String userId,
            String action,
            String resourceType,
            String resourceId,
            Map<String, Object> details,
            String ipAddress,
            Instant createdAt
    ) {}
}
