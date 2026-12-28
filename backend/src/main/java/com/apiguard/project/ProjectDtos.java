package com.apiguard.project;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class ProjectDtos {

    private ProjectDtos() {
    }

    public record CreateProjectRequest(
            @NotBlank @Size(max = 120) String name,
            @Size(max = 500) String description
    ) {}

    public record UpdateProjectRequest(
            @NotBlank @Size(max = 120) String name,
            @Size(max = 500) String description
    ) {}

    public record ProjectResponse(
            String id,
            String workspaceId,
            String name,
            String slug,
            String description,
            String createdBy,
            Instant createdAt,
            Instant updatedAt
    ) {
        public static ProjectResponse from(Project p) {
            return new ProjectResponse(
                    p.getId(), p.getWorkspaceId(), p.getName(), p.getSlug(),
                    p.getDescription(), p.getCreatedBy(), p.getCreatedAt(), p.getUpdatedAt()
            );
        }
    }
}
