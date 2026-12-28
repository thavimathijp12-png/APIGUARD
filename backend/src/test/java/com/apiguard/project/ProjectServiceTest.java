package com.apiguard.project;

import com.apiguard.audit.AuditService;
import com.apiguard.common.ResourceNotFoundException;
import com.apiguard.security.RoleName;
import com.apiguard.security.UserPrincipal;
import com.apiguard.workspace.WorkspaceAccessService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProjectServiceTest {

    @Mock private ProjectRepository projectRepository;
    @Mock private WorkspaceAccessService accessService;
    @Mock private AuditService auditService;

    private ProjectService service;
    private UserPrincipal user;

    @BeforeEach
    void setUp() {
        service = new ProjectService(projectRepository, accessService, auditService);
        user = new UserPrincipal("user-1", "Dev User", "dev@apiguardian-demo.internal", "hash", "DEVELOPER", true);
    }

    @Test
    void createGeneratesUniqueSlugWhenBaseSlugExists() {
        when(projectRepository.existsByWorkspaceIdAndSlug("ws-1", "core-banking")).thenReturn(true);
        when(projectRepository.existsByWorkspaceIdAndSlug("ws-1", "core-banking-1")).thenReturn(false);
        when(projectRepository.save(any(Project.class))).thenAnswer(inv -> {
            Project p = inv.getArgument(0);
            p.setId("proj-1");
            return p;
        });

        ProjectDtos.ProjectResponse res = service.create(
                "ws-1", new ProjectDtos.CreateProjectRequest("  Core Banking  ", "Banking APIs"), user);

        assertEquals("Core Banking", res.name());
        assertEquals("core-banking-1", res.slug());
        assertEquals("user-1", res.createdBy());
        verify(accessService).requireRole("ws-1", user, RoleName.ADMIN, RoleName.TEAM_LEAD, RoleName.DEVELOPER);
        verify(auditService).recordSimple(eq("ws-1"), eq("user-1"), eq("PROJECT_CREATED"), eq("PROJECT"), eq("proj-1"),
                eq(Map.of("name", "Core Banking")));
    }

    @Test
    void getThrowsNotFoundWhenProjectMissingInWorkspace() {
        when(projectRepository.findByIdAndWorkspaceId("proj-99", "ws-1")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> service.get("ws-1", "proj-99", user));
        verify(accessService).requireMember("ws-1", user);
    }

    @Test
    void listReturnsWorkspaceProjects() {
        Project p = new Project();
        p.setId("proj-1");
        p.setWorkspaceId("ws-1");
        p.setName("Payments");
        p.setSlug("payments");
        when(projectRepository.findByWorkspaceIdOrderByCreatedAtDesc("ws-1")).thenReturn(List.of(p));

        List<ProjectDtos.ProjectResponse> res = service.list("ws-1", user);

        assertEquals(1, res.size());
        assertEquals("Payments", res.get(0).name());
        verify(accessService).requireMember("ws-1", user);
    }

    @Test
    void updateTrimsNameAndRecordsAudit() {
        Project existing = new Project();
        existing.setId("proj-1");
        existing.setWorkspaceId("ws-1");
        existing.setName("Old Name");
        existing.setSlug("old-name");
        when(projectRepository.findByIdAndWorkspaceId("proj-1", "ws-1")).thenReturn(Optional.of(existing));
        when(projectRepository.save(existing)).thenReturn(existing);

        ProjectDtos.ProjectResponse res = service.update(
                "ws-1", "proj-1", new ProjectDtos.UpdateProjectRequest("  New Name  ", "Updated"), user);

        assertEquals("New Name", res.name());
        assertEquals("Updated", res.description());
        verify(auditService).recordSimple(eq("ws-1"), eq("user-1"), eq("PROJECT_UPDATED"), eq("PROJECT"), eq("proj-1"), anyMap());
    }

    @Test
    void deleteRequiresAdminOrTeamLeadAndAudits() {
        Project existing = new Project();
        existing.setId("proj-1");
        existing.setWorkspaceId("ws-1");
        existing.setName("Payments");
        when(projectRepository.findByIdAndWorkspaceId("proj-1", "ws-1")).thenReturn(Optional.of(existing));

        service.delete("ws-1", "proj-1", user);

        verify(accessService).requireRole("ws-1", user, RoleName.ADMIN, RoleName.TEAM_LEAD);
        verify(projectRepository).delete(existing);
        verify(auditService).recordSimple(eq("ws-1"), eq("user-1"), eq("PROJECT_DELETED"), eq("PROJECT"), eq("proj-1"),
                eq(Map.of("name", "Payments")));
    }
}
