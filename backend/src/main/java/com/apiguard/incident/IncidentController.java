package com.apiguard.incident;

import com.apiguard.common.PagedResponse;
import com.apiguard.security.CurrentUser;
import com.apiguard.security.UserPrincipal;
import com.apiguard.workspace.WorkspaceAccessService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/incidents")
@Tag(name = "Incidents", description = "Incident lifecycle, comments, assignments, and timelines")
public class IncidentController {

    private final IncidentService incidentService;
    private final WorkspaceAccessService accessService;

    public IncidentController(IncidentService incidentService, WorkspaceAccessService accessService) {
        this.incidentService = incidentService;
        this.accessService = accessService;
    }

    @GetMapping
    public PagedResponse<IncidentDtos.IncidentResponse> list(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String severity,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @CurrentUser UserPrincipal user) {
        return incidentService.list(resolveWs(headerWs, queryWs, user), status, severity, page, size, user);
    }

    @GetMapping("/recent")
    public List<IncidentDtos.IncidentResponse> recent(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @CurrentUser UserPrincipal user) {
        return incidentService.recent(resolveWs(headerWs, queryWs, user), user);
    }

    @PostMapping
    public ResponseEntity<IncidentDtos.IncidentResponse> create(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @Valid @RequestBody IncidentDtos.CreateIncidentRequest req,
            @CurrentUser UserPrincipal user) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(incidentService.create(resolveWs(headerWs, queryWs, user), req, user));
    }

    @GetMapping("/{id}")
    public IncidentDtos.IncidentDetailResponse detail(
            @PathVariable String id,
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @CurrentUser UserPrincipal user) {
        return incidentService.getDetail(resolveWs(headerWs, queryWs, user), id, user);
    }

    @PutMapping("/{id}")
    public IncidentDtos.IncidentResponse update(
            @PathVariable String id,
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @Valid @RequestBody IncidentDtos.UpdateIncidentRequest req,
            @CurrentUser UserPrincipal user) {
        return incidentService.update(resolveWs(headerWs, queryWs, user), id, req, user);
    }

    @PostMapping("/{id}/resolve")
    public IncidentDtos.IncidentResponse resolve(
            @PathVariable String id,
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @CurrentUser UserPrincipal user) {
        return incidentService.resolve(resolveWs(headerWs, queryWs, user), id, user);
    }

    @PostMapping("/{id}/reopen")
    public IncidentDtos.IncidentResponse reopen(
            @PathVariable String id,
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @CurrentUser UserPrincipal user) {
        return incidentService.reopen(resolveWs(headerWs, queryWs, user), id, user);
    }

    @PostMapping("/{id}/comments")
    public ResponseEntity<IncidentDtos.CommentResponse> addComment(
            @PathVariable String id,
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @Valid @RequestBody IncidentDtos.AddCommentRequest req,
            @CurrentUser UserPrincipal user) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(incidentService.addComment(resolveWs(headerWs, queryWs, user), id, req, user));
    }

    private String resolveWs(String headerWs, String queryWs, UserPrincipal user) {
        return accessService.resolveWorkspaceId(headerWs != null && !headerWs.isBlank() ? headerWs : queryWs, user);
    }
}
