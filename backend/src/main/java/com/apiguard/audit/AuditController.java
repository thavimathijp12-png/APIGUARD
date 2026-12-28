package com.apiguard.audit;

import com.apiguard.common.PagedResponse;
import com.apiguard.security.CurrentUser;
import com.apiguard.security.UserPrincipal;
import com.apiguard.workspace.WorkspaceAccessService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/audit-logs")
@Tag(name = "Audit Logs", description = "Workspace audit trail")
public class AuditController {

    private final AuditService auditService;
    private final WorkspaceAccessService accessService;

    public AuditController(AuditService auditService, WorkspaceAccessService accessService) {
        this.auditService = auditService;
        this.accessService = accessService;
    }

    @GetMapping
    public PagedResponse<AuditService.AuditLogResponse> list(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @RequestParam(required = false) String action,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "25") int size,
            @CurrentUser UserPrincipal user) {
        String wsId = accessService.resolveWorkspaceId(headerWs != null && !headerWs.isBlank() ? headerWs : queryWs, user);
        int safeSize = Math.min(Math.max(size, 1), 100);
        return PagedResponse.from(auditService.listForWorkspace(wsId, action, PageRequest.of(Math.max(page, 0), safeSize)));
    }
}
