package com.apiguard.project;

import com.apiguard.common.MessageResponse;
import com.apiguard.security.CurrentUser;
import com.apiguard.security.UserPrincipal;
import com.apiguard.workspace.WorkspaceAccessService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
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
@RequestMapping("/api/v1/projects")
@Tag(name = "Projects", description = "Workspace-scoped project management")
public class ProjectController {

    private final ProjectService projectService;
    private final WorkspaceAccessService accessService;

    public ProjectController(ProjectService projectService, WorkspaceAccessService accessService) {
        this.projectService = projectService;
        this.accessService = accessService;
    }

    @PostMapping
    public ResponseEntity<ProjectDtos.ProjectResponse> create(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @Valid @RequestBody ProjectDtos.CreateProjectRequest req,
            @CurrentUser UserPrincipal user) {
        String wsId = accessService.resolveWorkspaceId(firstNonBlank(headerWs, queryWs), user);
        return ResponseEntity.status(HttpStatus.CREATED).body(projectService.create(wsId, req, user));
    }

    @GetMapping
    public List<ProjectDtos.ProjectResponse> list(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @CurrentUser UserPrincipal user) {
        String wsId = accessService.resolveWorkspaceId(firstNonBlank(headerWs, queryWs), user);
        return projectService.list(wsId, user);
    }

    @GetMapping("/{id}")
    public ProjectDtos.ProjectResponse get(
            @PathVariable String id,
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @CurrentUser UserPrincipal user) {
        String wsId = accessService.resolveWorkspaceId(firstNonBlank(headerWs, queryWs), user);
        return projectService.get(wsId, id, user);
    }

    @PutMapping("/{id}")
    public ProjectDtos.ProjectResponse update(
            @PathVariable String id,
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @Valid @RequestBody ProjectDtos.UpdateProjectRequest req,
            @CurrentUser UserPrincipal user) {
        String wsId = accessService.resolveWorkspaceId(firstNonBlank(headerWs, queryWs), user);
        return projectService.update(wsId, id, req, user);
    }

    @DeleteMapping("/{id}")
    public MessageResponse delete(
            @PathVariable String id,
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @CurrentUser UserPrincipal user) {
        String wsId = accessService.resolveWorkspaceId(firstNonBlank(headerWs, queryWs), user);
        projectService.delete(wsId, id, user);
        return new MessageResponse("Project deleted successfully");
    }

    private String firstNonBlank(String a, String b) {
        return (a != null && !a.isBlank()) ? a : b;
    }
}
