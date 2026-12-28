package com.apiguard.project;

import com.apiguard.audit.AuditService;
import com.apiguard.common.ResourceNotFoundException;
import com.apiguard.security.RoleName;
import com.apiguard.security.UserPrincipal;
import com.apiguard.workspace.WorkspaceAccessService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final WorkspaceAccessService accessService;
    private final AuditService auditService;

    public ProjectService(ProjectRepository projectRepository,
                          WorkspaceAccessService accessService,
                          AuditService auditService) {
        this.projectRepository = projectRepository;
        this.accessService = accessService;
        this.auditService = auditService;
    }

    @Transactional
    public ProjectDtos.ProjectResponse create(String workspaceId, ProjectDtos.CreateProjectRequest req, UserPrincipal user) {
        accessService.requireRole(workspaceId, user, RoleName.ADMIN, RoleName.TEAM_LEAD, RoleName.DEVELOPER);
        Project project = new Project();
        project.setWorkspaceId(workspaceId);
        project.setName(req.name().trim());
        project.setSlug(generateUniqueSlug(workspaceId, req.name()));
        project.setDescription(req.description());
        project.setCreatedBy(user.getId());
        Project saved = projectRepository.save(project);
        auditService.recordSimple(workspaceId, user.getId(), "PROJECT_CREATED", "PROJECT", saved.getId(),
                Map.of("name", saved.getName()));
        return ProjectDtos.ProjectResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public List<ProjectDtos.ProjectResponse> list(String workspaceId, UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        return projectRepository.findByWorkspaceIdOrderByCreatedAtDesc(workspaceId).stream()
                .map(ProjectDtos.ProjectResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProjectDtos.ProjectResponse get(String workspaceId, String projectId, UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        Project p = projectRepository.findByIdAndWorkspaceId(projectId, workspaceId)
                .orElseThrow(() -> new ResourceNotFoundException("Project", projectId));
        return ProjectDtos.ProjectResponse.from(p);
    }

    @Transactional
    public ProjectDtos.ProjectResponse update(String workspaceId, String projectId,
                                              ProjectDtos.UpdateProjectRequest req, UserPrincipal user) {
        accessService.requireRole(workspaceId, user, RoleName.ADMIN, RoleName.TEAM_LEAD, RoleName.DEVELOPER);
        Project p = projectRepository.findByIdAndWorkspaceId(projectId, workspaceId)
                .orElseThrow(() -> new ResourceNotFoundException("Project", projectId));
        p.setName(req.name().trim());
        p.setDescription(req.description());
        Project saved = projectRepository.save(p);
        auditService.recordSimple(workspaceId, user.getId(), "PROJECT_UPDATED", "PROJECT", saved.getId(),
                Map.of("name", saved.getName()));
        return ProjectDtos.ProjectResponse.from(saved);
    }

    @Transactional
    public void delete(String workspaceId, String projectId, UserPrincipal user) {
        accessService.requireRole(workspaceId, user, RoleName.ADMIN, RoleName.TEAM_LEAD);
        Project p = projectRepository.findByIdAndWorkspaceId(projectId, workspaceId)
                .orElseThrow(() -> new ResourceNotFoundException("Project", projectId));
        projectRepository.delete(p);
        auditService.recordSimple(workspaceId, user.getId(), "PROJECT_DELETED", "PROJECT", projectId,
                Map.of("name", p.getName()));
    }

    private String generateUniqueSlug(String workspaceId, String name) {
        String base = name.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
        if (base.isBlank()) base = "project";
        String candidate = base;
        int suffix = 1;
        while (projectRepository.existsByWorkspaceIdAndSlug(workspaceId, candidate)) {
            candidate = base + "-" + suffix++;
        }
        return candidate;
    }
}
