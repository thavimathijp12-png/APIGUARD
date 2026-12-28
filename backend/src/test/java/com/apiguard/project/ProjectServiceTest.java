package com.apiguard.project;

import com.apiguard.audit.AuditService;
import com.apiguard.common.ResourceNotFoundException;
import com.apiguard.security.RoleName;
import com.apiguard.security.UserPrincipal;
import com.apiguard.workspace.WorkspaceAccessService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProjectServiceTest {

    @Mock private ProjectRepository projectRepository;
    @Mock private WorkspaceAccessService accessService;
    @Mock private AuditService auditService;

    @InjectMocks private ProjectService projectService;

    private UserPrincipal user;

    @BeforeEach
    void setUp() {
        user = new UserPrincipal("u-1", "Dev", "dev@apiguard.io", "hash", RoleName.DEVELOPER.name(), true);
    }

    @Test
    void create_generatesUniqueSlugWhenDuplicateExists() {
        when(projectRepository.existsByWorkspaceIdAndSlug("ws-1", "core-api")).thenReturn(true);
        when(projectRepository.existsByWorkspaceIdAndSlug("ws-1", "core-api-1")).thenReturn(false);
        when(projectRepository.save(any(Project.class))).thenAnswer(inv -> {
            Project p = inv.getArgument(0);
            p.setId("p-1");
            return p;
        });

        var res = projectService.create("ws-1", new ProjectDtos.CreateProjectRequest("  Core API  ", "desc"), user);

        assertEquals("p-1", res.id());
        assertEquals("Core API", res.name());
        assertEquals("core-api-1", res.slug());
        verify(accessService).requireRole("ws-1", user, RoleName.ADMIN, RoleName.TEAM_LEAD, RoleName.DEVELOPER);
        verify(auditService).recordSimple(eq("ws-1"), eq("u-1"), eq("PROJECT_CREATED"), eq("PROJECT"), eq("p-1"), anyMap());
    }

    @Test
    void get_missingProjectInWorkspace_throwsNotFound() {
        when(projectRepository.findByIdAndWorkspaceId("missing", "ws-1")).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> projectService.get("ws-1", "missing", user));
        verify(accessService).requireMember("ws-1", user);
    }

    @Test
    void list_returnsWorkspaceProjects() {
        Project p = new Project();
        p.setId("p-2");
        p.setWorkspaceId("ws-1");
        p.setName("Payments");
        p.setSlug("payments");
        when(projectRepository.findByWorkspaceIdOrderByCreatedAtDesc("ws-1")).thenReturn(List.of(p));

        var list = projectService.list("ws-1", user);
        assertEquals(1, list.size());
        assertEquals("Payments", list.get(0).name());
    }

    @Test
    void delete_requiresAdminOrTeamLead_andRecordsAudit() {
        Project p = new Project();
        p.setId("p-3");
        p.setWorkspaceId("ws-1");
        p.setName("Legacy");
        when(projectRepository.findByIdAndWorkspaceId("p-3", "ws-1")).thenReturn(Optional.of(p));

        projectService.delete("ws-1", "p-3", user);

        verify(accessService).requireRole("ws-1", user, RoleName.ADMIN, RoleName.TEAM_LEAD);
        verify(projectRepository).delete(p);
        verify(auditService).recordSimple(eq("ws-1"), eq("u-1"), eq("PROJECT_DELETED"), eq("PROJECT"), eq("p-3"), anyMap());
    }
}
