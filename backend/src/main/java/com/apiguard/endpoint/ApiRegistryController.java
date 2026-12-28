package com.apiguard.endpoint;

import com.apiguard.common.MessageResponse;
import com.apiguard.common.PagedResponse;
import com.apiguard.security.CurrentUser;
import com.apiguard.security.UserPrincipal;
import com.apiguard.workspace.WorkspaceAccessService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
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
@RequestMapping("/api/v1/apis")
@Tag(name = "API Registry", description = "Register, inspect, update, delete, and manage monitored API endpoints")
public class ApiRegistryController {

    private final EndpointService endpointService;
    private final WorkspaceAccessService accessService;

    public ApiRegistryController(EndpointService endpointService, WorkspaceAccessService accessService) {
        this.endpointService = endpointService;
        this.accessService = accessService;
    }

    @GetMapping
    public PagedResponse<EndpointDtos.ApiEndpointResponse> list(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String method,
            @RequestParam(required = false) String projectId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @CurrentUser UserPrincipal user) {
        String wsId = accessService.resolveWorkspaceId(firstNonBlank(headerWs, queryWs), user);
        int safeSize = Math.min(Math.max(size, 1), 100);
        return endpointService.list(wsId, search, method, projectId,
                PageRequest.of(Math.max(page, 0), safeSize, Sort.by(Sort.Direction.DESC, "createdAt")), user);
    }

    @PostMapping
    public ResponseEntity<EndpointDtos.ApiEndpointResponse> create(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @Valid @RequestBody EndpointDtos.CreateApiEndpointRequest req,
            @CurrentUser UserPrincipal user) {
        String wsId = accessService.resolveWorkspaceId(firstNonBlank(headerWs, queryWs), user);
        return ResponseEntity.status(HttpStatus.CREATED).body(endpointService.create(wsId, req, user));
    }

    @GetMapping("/{id}")
    public EndpointDtos.ApiEndpointResponse get(
            @PathVariable String id,
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @CurrentUser UserPrincipal user) {
        String wsId = accessService.resolveWorkspaceId(firstNonBlank(headerWs, queryWs), user);
        return endpointService.get(wsId, id, user);
    }

    @PutMapping("/{id}")
    public EndpointDtos.ApiEndpointResponse update(
            @PathVariable String id,
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @Valid @RequestBody EndpointDtos.UpdateApiEndpointRequest req,
            @CurrentUser UserPrincipal user) {
        String wsId = accessService.resolveWorkspaceId(firstNonBlank(headerWs, queryWs), user);
        return endpointService.update(wsId, id, req, user);
    }

    @PatchMapping("/{id}/monitoring")
    public EndpointDtos.ApiEndpointResponse toggleMonitoring(
            @PathVariable String id,
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @RequestBody EndpointDtos.ToggleMonitoringRequest req,
            @CurrentUser UserPrincipal user) {
        String wsId = accessService.resolveWorkspaceId(firstNonBlank(headerWs, queryWs), user);
        return endpointService.toggleMonitoring(wsId, id, req.enabled(), user);
    }

    @DeleteMapping("/{id}")
    public MessageResponse delete(
            @PathVariable String id,
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @CurrentUser UserPrincipal user) {
        String wsId = accessService.resolveWorkspaceId(firstNonBlank(headerWs, queryWs), user);
        endpointService.delete(wsId, id, user);
        return new MessageResponse("API endpoint deleted successfully");
    }

    @GetMapping("/environments")
    public List<EndpointDtos.EnvironmentResponse> listEnvironments(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @CurrentUser UserPrincipal user) {
        String wsId = accessService.resolveWorkspaceId(firstNonBlank(headerWs, queryWs), user);
        return endpointService.listEnvironments(wsId, user);
    }

    @PostMapping("/environments")
    public ResponseEntity<EndpointDtos.EnvironmentResponse> createEnvironment(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @Valid @RequestBody EndpointDtos.CreateEnvironmentRequest req,
            @CurrentUser UserPrincipal user) {
        String wsId = accessService.resolveWorkspaceId(firstNonBlank(headerWs, queryWs), user);
        return ResponseEntity.status(HttpStatus.CREATED).body(endpointService.createEnvironment(wsId, req, user));
    }

    private String firstNonBlank(String a, String b) {
        return (a != null && !a.isBlank()) ? a : b;
    }
}
