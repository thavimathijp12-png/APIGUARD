package com.apiguard.workspace;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.Map;

public final class WorkspaceDtos {

    private WorkspaceDtos() {
    }

    public record CreateWorkspaceRequest(
            @NotBlank @Size(max = 120) String name,
            @Size(max = 500) String description,
            @Size(max = 60) String defaultEnvironment
    ) {}

    public record UpdateWorkspaceRequest(
            @NotBlank @Size(max = 120) String name,
            @Size(max = 500) String description,
            @Size(max = 60) String defaultEnvironment,
            Map<String, Object> settings
    ) {}

    public record WorkspaceResponse(
            String id,
            String name,
            String slug,
            String description,
            String ownerId,
            String defaultEnvironment,
            Map<String, Object> settings,
            String userRole,
            long memberCount,
            Instant createdAt,
            Instant updatedAt
    ) {}

    public record AddMemberRequest(
            @NotBlank @Email String email,
            @NotBlank String role
    ) {}

    public record UpdateMemberRoleRequest(
            @NotBlank String role
    ) {}

    public record WorkspaceMemberResponse(
            String id,
            String workspaceId,
            String userId,
            String fullName,
            String email,
            String role,
            String status,
            String jobTitle,
            Instant joinedAt
    ) {}

    public record CreateInvitationRequest(
            @NotBlank @Email String email,
            @NotBlank String role
    ) {}

    public record InvitationResponse(
            String id,
            String workspaceId,
            String email,
            String role,
            String status,
            String invitedBy,
            Instant expiresAt,
            Instant createdAt
    ) {}
}
