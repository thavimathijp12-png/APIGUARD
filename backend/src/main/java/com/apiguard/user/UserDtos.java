package com.apiguard.user;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class UserDtos {

    private UserDtos() {
    }

    public record UserProfileResponse(
            String id,
            String fullName,
            String email,
            String role,
            boolean active,
            String avatarUrl,
            String jobTitle,
            String timezone,
            Instant lastLoginAt,
            Instant createdAt
    ) {
        public static UserProfileResponse from(User user) {
            return new UserProfileResponse(
                    user.getId(),
                    user.getFullName(),
                    user.getEmail(),
                    user.getRole() != null ? user.getRole().getName() : null,
                    user.isActive(),
                    user.getAvatarUrl(),
                    user.getJobTitle(),
                    user.getTimezone(),
                    user.getLastLoginAt(),
                    user.getCreatedAt()
            );
        }
    }

    public record UpdateProfileRequest(
            @NotBlank @Size(max = 120) String fullName,
            @Size(max = 500) String avatarUrl,
            @Size(max = 100) String jobTitle,
            @Size(max = 64) String timezone
    ) {}

    public record UpdateUserRoleRequest(
            @NotBlank String role
    ) {}

    public record UpdateUserStatusRequest(
            boolean active
    ) {}

    public record ChangePasswordRequest(
            @NotBlank String currentPassword,
            @NotBlank @Size(min = 8, max = 128) String newPassword
    ) {}
}
