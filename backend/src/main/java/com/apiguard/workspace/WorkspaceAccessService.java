package com.apiguard.workspace;

import com.apiguard.common.ForbiddenException;
import com.apiguard.common.ResourceNotFoundException;
import com.apiguard.security.RoleName;
import com.apiguard.security.UserPrincipal;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class WorkspaceAccessService {

    private final WorkspaceRepository workspaceRepository;
    private final WorkspaceMemberRepository memberRepository;

    public WorkspaceAccessService(WorkspaceRepository workspaceRepository,
                                  WorkspaceMemberRepository memberRepository) {
        this.workspaceRepository = workspaceRepository;
        this.memberRepository = memberRepository;
    }

    /**
     * Resolves workspaceId from header/query parameter if supplied; otherwise returns
     * the authenticated user's primary workspace for ergonomic frontend integration.
     */
    @Transactional(readOnly = true)
    public String resolveWorkspaceId(String requestedWorkspaceId, UserPrincipal user) {
        if (requestedWorkspaceId != null && !requestedWorkspaceId.isBlank()) {
            String trimmed = requestedWorkspaceId.trim();
            requireMember(trimmed, user);
            return trimmed;
        }
        return memberRepository.findFirstByUserIdOrderByJoinedAtAsc(user.getId())
                .map(WorkspaceMember::getWorkspaceId)
                .orElseThrow(() -> new ResourceNotFoundException("No workspace found for current user. Please create a workspace first."));
    }

    @Transactional(readOnly = true)
    public Workspace requireMember(String workspaceId, UserPrincipal user) {
        Workspace ws = workspaceRepository.findById(workspaceId)
                .orElseThrow(() -> new ResourceNotFoundException("Workspace", workspaceId));
        if (RoleName.ADMIN.name().equals(user.getRoleName())) {
            return ws;
        }
        boolean isMember = memberRepository.existsByWorkspaceIdAndUserId(workspaceId, user.getId());
        if (!isMember) {
            throw new ForbiddenException("Access denied to this workspace");
        }
        return ws;
    }

    @Transactional(readOnly = true)
    public Workspace requireRole(String workspaceId, UserPrincipal user, RoleName... allowedRoles) {
        Workspace ws = workspaceRepository.findById(workspaceId)
                .orElseThrow(() -> new ResourceNotFoundException("Workspace", workspaceId));
        if (RoleName.ADMIN.name().equals(user.getRoleName())) {
            return ws;
        }
        WorkspaceMember member = memberRepository.findByWorkspaceIdAndUserId(workspaceId, user.getId())
                .orElseThrow(() -> new ForbiddenException("Access denied to this workspace"));
        Set<String> allowed = Arrays.stream(allowedRoles).map(Enum::name).collect(Collectors.toSet());
        String memberRole = member.getRole() != null ? member.getRole().getName() : "";
        if (!allowed.contains(memberRole)) {
            throw new ForbiddenException("Insufficient workspace role to perform this action");
        }
        return ws;
    }

    @Transactional(readOnly = true)
    public void requireOwnerOrAdmin(Workspace workspace, UserPrincipal user) {
        if (RoleName.ADMIN.name().equals(user.getRoleName())) {
            return;
        }
        if (!workspace.getOwnerId().equals(user.getId())) {
            throw new ForbiddenException("Only the workspace owner or a platform admin can perform this action");
        }
    }

    @Transactional(readOnly = true)
    public List<String> getAccessibleWorkspaceIds(UserPrincipal user) {
        return memberRepository.findByUserId(user.getId()).stream()
                .map(WorkspaceMember::getWorkspaceId)
                .toList();
    }
}
