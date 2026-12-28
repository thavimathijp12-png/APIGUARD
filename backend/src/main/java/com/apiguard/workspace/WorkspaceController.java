package com.apiguard.workspace;

import com.apiguard.common.MessageResponse;
import com.apiguard.security.CurrentUser;
import com.apiguard.security.UserPrincipal;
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
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/workspaces")
@Tag(name = "Workspaces", description = "Workspace management and member isolation")
public class WorkspaceController {

    private final WorkspaceService workspaceService;

    public WorkspaceController(WorkspaceService workspaceService) {
        this.workspaceService = workspaceService;
    }

    @PostMapping
    public ResponseEntity<WorkspaceDtos.WorkspaceResponse> create(
            @Valid @RequestBody WorkspaceDtos.CreateWorkspaceRequest request,
            @CurrentUser UserPrincipal user) {
        return ResponseEntity.status(HttpStatus.CREATED).body(workspaceService.create(request, user));
    }

    @GetMapping
    public List<WorkspaceDtos.WorkspaceResponse> list(@CurrentUser UserPrincipal user) {
        return workspaceService.listForUser(user);
    }

    @GetMapping("/{id}")
    public WorkspaceDtos.WorkspaceResponse get(@PathVariable String id, @CurrentUser UserPrincipal user) {
        return workspaceService.getById(id, user);
    }

    @PutMapping("/{id}")
    public WorkspaceDtos.WorkspaceResponse update(
            @PathVariable String id,
            @Valid @RequestBody WorkspaceDtos.UpdateWorkspaceRequest request,
            @CurrentUser UserPrincipal user) {
        return workspaceService.update(id, request, user);
    }

    @DeleteMapping("/{id}")
    public MessageResponse delete(@PathVariable String id, @CurrentUser UserPrincipal user) {
        workspaceService.delete(id, user);
        return new MessageResponse("Workspace deleted successfully");
    }

    @GetMapping("/{id}/members")
    public List<WorkspaceDtos.WorkspaceMemberResponse> members(@PathVariable String id, @CurrentUser UserPrincipal user) {
        return workspaceService.listMembers(id, user);
    }

    @PostMapping("/{id}/members")
    public ResponseEntity<WorkspaceDtos.WorkspaceMemberResponse> addMember(
            @PathVariable String id,
            @Valid @RequestBody WorkspaceDtos.AddMemberRequest request,
            @CurrentUser UserPrincipal user) {
        return ResponseEntity.status(HttpStatus.CREATED).body(workspaceService.addMember(id, request, user));
    }

    @PutMapping("/{id}/members/{memberId}/role")
    public WorkspaceDtos.WorkspaceMemberResponse updateMemberRole(
            @PathVariable String id,
            @PathVariable String memberId,
            @Valid @RequestBody WorkspaceDtos.UpdateMemberRoleRequest request,
            @CurrentUser UserPrincipal user) {
        return workspaceService.updateMemberRole(id, memberId, request, user);
    }

    @DeleteMapping("/{id}/members/{memberId}")
    public MessageResponse removeMember(
            @PathVariable String id,
            @PathVariable String memberId,
            @CurrentUser UserPrincipal user) {
        workspaceService.removeMember(id, memberId, user);
        return new MessageResponse("Workspace member removed successfully");
    }
}
