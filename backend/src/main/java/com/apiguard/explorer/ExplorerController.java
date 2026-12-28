package com.apiguard.explorer;

import com.apiguard.common.PagedResponse;
import com.apiguard.security.CurrentUser;
import com.apiguard.security.UserPrincipal;
import com.apiguard.workspace.WorkspaceAccessService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/explorer")
@Tag(name = "API Explorer", description = "Execute outbound HTTP requests safely and manage collections & history")
public class ExplorerController {

    private final ExplorerService explorerService;
    private final WorkspaceAccessService accessService;

    public ExplorerController(ExplorerService explorerService, WorkspaceAccessService accessService) {
        this.explorerService = explorerService;
        this.accessService = accessService;
    }

    @PostMapping("/execute")
    public ExplorerDtos.ExecuteResponse execute(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @Valid @RequestBody ExplorerDtos.ExecuteRequest req,
            @CurrentUser UserPrincipal user) {
        String wsId = accessService.resolveWorkspaceId(firstNonBlank(headerWs, queryWs), user);
        return explorerService.execute(wsId, req, user);
    }

    @GetMapping("/collections")
    public List<ExplorerDtos.CollectionResponse> listCollections(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @CurrentUser UserPrincipal user) {
        String wsId = accessService.resolveWorkspaceId(firstNonBlank(headerWs, queryWs), user);
        return explorerService.listCollections(wsId, user);
    }

    @PostMapping("/collections")
    public ResponseEntity<ExplorerDtos.CollectionResponse> createCollection(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @Valid @RequestBody ExplorerDtos.CreateCollectionRequest req,
            @CurrentUser UserPrincipal user) {
        String wsId = accessService.resolveWorkspaceId(firstNonBlank(headerWs, queryWs), user);
        return ResponseEntity.status(HttpStatus.CREATED).body(explorerService.createCollection(wsId, req, user));
    }

    @GetMapping("/history")
    public PagedResponse<ExplorerDtos.HistoryResponse> listHistory(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "25") int size,
            @CurrentUser UserPrincipal user) {
        String wsId = accessService.resolveWorkspaceId(firstNonBlank(headerWs, queryWs), user);
        return explorerService.listHistory(wsId, page, size, user);
    }

    private String firstNonBlank(String a, String b) {
        return (a != null && !a.isBlank()) ? a : b;
    }
}
