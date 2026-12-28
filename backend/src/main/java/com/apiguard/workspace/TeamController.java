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
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/team")
@Tag(name = "Team", description = "Team members and workspace invitations")
public class TeamController {

    private final WorkspaceService workspaceService;
    private final WorkspaceAccessService accessService;

    public TeamController(WorkspaceService workspaceService, WorkspaceAccessService accessService) {
        this.workspaceService = workspaceService;
        this.accessService = accessService;
    }

    @GetMapping("/members")
    public List<WorkspaceDtos.WorkspaceMemberResponse> listMembers(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @CurrentUser UserPrincipal user) {
        String workspaceId = accessService.resolveWorkspaceId(firstNonBlank(headerWs, queryWs), user);
        return workspaceService.listMembers(workspaceId, user);
    }

    @PostMapping("/members")
    public ResponseEntity<WorkspaceDtos.WorkspaceMemberResponse> addMember(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @Valid @RequestBody WorkspaceDtos.AddMemberRequest request,
            @CurrentUser UserPrincipal user) {
        String workspaceId = accessService.resolveWorkspaceId(firstNonBlank(headerWs, queryWs), user);
        return ResponseEntity.status(HttpStatus.CREATED).body(workspaceService.addMember(workspaceId, request, user));
    }

    @PutMapping("/members/{memberId}/role")
    public WorkspaceDtos.WorkspaceMemberResponse updateRole(
            @PathVariable String memberId,
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @Valid @RequestBody WorkspaceDtos.UpdateMemberRoleRequest request,
            @CurrentUser UserPrincipal user) {
        String workspaceId = accessService.resolveWorkspaceId(firstNonBlank(headerWs, queryWs), user);
        return workspaceService.updateMemberRole(workspaceId, memberId, request, user);
    }

    @DeleteMapping("/members/{memberId}")
    public MessageResponse removeMember(
            @PathVariable String memberId,
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @CurrentUser UserPrincipal user) {
        String workspaceId = accessService.resolveWorkspaceId(firstNonBlank(headerWs, queryWs), user);
        workspaceService.removeMember(workspaceId, memberId, user);
        return new MessageResponse("Member removed successfully");
    }

    @GetMapping("/invitations")
    public List<WorkspaceDtos.InvitationResponse> listInvitations(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @CurrentUser UserPrincipal user) {
        String workspaceId = accessService.resolveWorkspaceId(firstNonBlank(headerWs, queryWs), user);
        return workspaceService.listInvitations(workspaceId, user);
    }

    @PostMapping("/invitations")
    public ResponseEntity<WorkspaceDtos.InvitationResponse> createInvitation(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @Valid @RequestBody WorkspaceDtos.CreateInvitationRequest request,
            @CurrentUser UserPrincipal user) {
        String workspaceId = accessService.resolveWorkspaceId(firstNonBlank(headerWs, queryWs), user);
        return ResponseEntity.status(HttpStatus.CREATED).body(workspaceService.createInvitation(workspaceId, request, user));
    }

    private String firstNonBlank(String a, String b) {
        return (a != null && !a.isBlank()) ? a : b;
    }
}
