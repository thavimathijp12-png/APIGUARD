package com.apiguard.workspace;

import com.apiguard.audit.AuditService;
import com.apiguard.common.BadRequestException;
import com.apiguard.common.ConflictException;
import com.apiguard.common.JsonUtils;
import com.apiguard.common.ResourceNotFoundException;
import com.apiguard.security.JwtService;
import com.apiguard.security.RoleName;
import com.apiguard.security.UserPrincipal;
import com.apiguard.user.Role;
import com.apiguard.user.RoleRepository;
import com.apiguard.user.User;
import com.apiguard.user.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class WorkspaceServiceTest {

    @Mock private WorkspaceRepository workspaceRepository;
    @Mock private WorkspaceMemberRepository memberRepository;
    @Mock private WorkspaceInvitationRepository invitationRepository;
    @Mock private UserRepository userRepository;
    @Mock private RoleRepository roleRepository;
    @Mock private WorkspaceAccessService accessService;
    @Mock private AuditService auditService;
    @Mock private JwtService jwtService;

    private WorkspaceService service;
    private UserPrincipal lead;
    private User ownerUser;
    private Role teamLeadRole;

    @BeforeEach
    void setUp() {
        service = new WorkspaceService(
                workspaceRepository, memberRepository, invitationRepository,
                userRepository, roleRepository, accessService, auditService,
                new JsonUtils(new ObjectMapper()), jwtService);
        lead = new UserPrincipal("u-owner", "Owner", "owner@apiguardian-demo.internal", "hash", "TEAM_LEAD", true);
        ownerUser = new User();
        ownerUser.setId("u-owner");
        ownerUser.setFullName("Owner");
        ownerUser.setEmail("owner@apiguardian-demo.internal");

        teamLeadRole = new Role();
        teamLeadRole.setId("r-lead");
        teamLeadRole.setName("TEAM_LEAD");
    }

    @Test
    void createGeneratesUniqueSlugDefaultsEnvAndAddsOwnerMember() {
        when(userRepository.findById("u-owner")).thenReturn(Optional.of(ownerUser));
        when(workspaceRepository.existsBySlug("core-banking")).thenReturn(true);
        when(workspaceRepository.existsBySlug("core-banking-1")).thenReturn(false);
        when(workspaceRepository.save(any(Workspace.class))).thenAnswer(inv -> {
            Workspace w = inv.getArgument(0);
            w.setId("ws-1");
            return w;
        });
        when(roleRepository.findByNameIgnoreCase("TEAM_LEAD")).thenReturn(Optional.of(teamLeadRole));
        when(memberRepository.countByWorkspaceId("ws-1")).thenReturn(1L);

        WorkspaceDtos.WorkspaceResponse res = service.create(
                new WorkspaceDtos.CreateWorkspaceRequest("  Core Banking  ", "Banking APIs", "   "), lead);

        assertEquals("ws-1", res.id());
        assertEquals("Core Banking", res.name());
        assertEquals("core-banking-1", res.slug());
        assertEquals("production", res.defaultEnvironment());
        assertEquals("TEAM_LEAD", res.userRole());
        assertEquals(1L, res.memberCount());
        verify(memberRepository).save(argThat(m -> "ACTIVE".equals(m.getStatus()) && "u-owner".equals(m.getUser().getId())));
        verify(auditService).recordSimple(eq("ws-1"), eq("u-owner"), eq("WORKSPACE_CREATED"), eq("WORKSPACE"), eq("ws-1"), anyMap());
    }

    @Test
    void addMemberRejectsExistingMemberWithConflict() {
        User target = new User();
        target.setId("u-2");
        target.setEmail("dev@apiguardian-demo.internal");
        when(userRepository.findByEmailIgnoreCase("dev@apiguardian-demo.internal")).thenReturn(Optional.of(target));
        when(memberRepository.existsByWorkspaceIdAndUserId("ws-1", "u-2")).thenReturn(true);

        assertThrows(ConflictException.class, () -> service.addMember(
                "ws-1", new WorkspaceDtos.AddMemberRequest("dev@apiguardian-demo.internal", "DEVELOPER"), lead));
        verify(accessService).requireRole("ws-1", lead, RoleName.ADMIN, RoleName.TEAM_LEAD);
        verify(memberRepository, never()).save(any());
    }

    @Test
    void addMemberRejectsUnsupportedRole() {
        User target = new User();
        target.setId("u-2");
        target.setEmail("dev@apiguardian-demo.internal");
        when(userRepository.findByEmailIgnoreCase("dev@apiguardian-demo.internal")).thenReturn(Optional.of(target));
        when(memberRepository.existsByWorkspaceIdAndUserId("ws-1", "u-2")).thenReturn(false);

        BadRequestException ex = assertThrows(BadRequestException.class, () -> service.addMember(
                "ws-1", new WorkspaceDtos.AddMemberRequest("dev@apiguardian-demo.internal", "SUPER_ADMIN"), lead));
        assertEquals("INVALID_ROLE", ex.getCode());
    }

    @Test
    void removeMemberPreventsRemovingWorkspaceOwner() {
        Workspace ws = new Workspace();
        ws.setId("ws-1");
        ws.setOwnerId("u-owner");
        WorkspaceMember ownerMember = new WorkspaceMember();
        ownerMember.setId("m-1");
        ownerMember.setWorkspaceId("ws-1");
        ownerMember.setUser(ownerUser);

        when(accessService.requireRole("ws-1", lead, RoleName.ADMIN, RoleName.TEAM_LEAD)).thenReturn(ws);
        when(memberRepository.findById("m-1")).thenReturn(Optional.of(ownerMember));

        BadRequestException ex = assertThrows(BadRequestException.class,
                () -> service.removeMember("ws-1", "m-1", lead));
        assertEquals("CANNOT_REMOVE_OWNER", ex.getCode());
        verify(memberRepository, never()).delete(any());
    }

    @Test
    void removeMemberDeletesNonOwnerAndAudits() {
        Workspace ws = new Workspace();
        ws.setId("ws-1");
        ws.setOwnerId("u-owner");
        User other = new User();
        other.setId("u-2");
        WorkspaceMember otherMember = new WorkspaceMember();
        otherMember.setId("m-2");
        otherMember.setWorkspaceId("ws-1");
        otherMember.setUser(other);

        when(accessService.requireRole("ws-1", lead, RoleName.ADMIN, RoleName.TEAM_LEAD)).thenReturn(ws);
        when(memberRepository.findById("m-2")).thenReturn(Optional.of(otherMember));

        service.removeMember("ws-1", "m-2", lead);

        verify(memberRepository).delete(otherMember);
        verify(auditService).recordSimple(eq("ws-1"), eq("u-owner"), eq("WORKSPACE_MEMBER_REMOVED"),
                eq("WORKSPACE_MEMBER"), eq("m-2"), anyMap());
    }

    @Test
    void createInvitationRejectsDuplicatePendingInvitation() {
        when(invitationRepository.existsByWorkspaceIdAndEmailIgnoreCaseAndStatus(
                "ws-1", "new@apiguardian-demo.internal", "PENDING")).thenReturn(true);

        assertThrows(ConflictException.class, () -> service.createInvitation(
                "ws-1", new WorkspaceDtos.CreateInvitationRequest("  NEW@apiguardian-demo.internal  ", "DEVELOPER"), lead));
        verify(invitationRepository, never()).save(any());
    }

    @Test
    void createInvitationHashesTokenAndPersistsPendingInvite() {
        Role devRole = new Role();
        devRole.setId("r-dev");
        devRole.setName("DEVELOPER");

        when(invitationRepository.existsByWorkspaceIdAndEmailIgnoreCaseAndStatus(
                "ws-1", "new@apiguardian-demo.internal", "PENDING")).thenReturn(false);
        when(roleRepository.findByNameIgnoreCase("DEVELOPER")).thenReturn(Optional.of(devRole));
        when(jwtService.hashToken(anyString())).thenReturn("hashed-token-value");
        when(invitationRepository.save(any(WorkspaceInvitation.class))).thenAnswer(inv -> {
            WorkspaceInvitation i = inv.getArgument(0);
            i.setId("inv-1");
            return i;
        });

        WorkspaceDtos.InvitationResponse res = service.createInvitation(
                "ws-1", new WorkspaceDtos.CreateInvitationRequest("NEW@apiguardian-demo.internal", "DEVELOPER"), lead);

        assertEquals("inv-1", res.id());
        assertEquals("new@apiguardian-demo.internal", res.email());
        assertEquals("PENDING", res.status());
        assertEquals("DEVELOPER", res.role());

        ArgumentCaptor<WorkspaceInvitation> captor = ArgumentCaptor.forClass(WorkspaceInvitation.class);
        verify(invitationRepository).save(captor.capture());
        assertEquals("hashed-token-value", captor.getValue().getTokenHash());
        assertNotNull(captor.getValue().getExpiresAt());
    }

    @Test
    void deleteEnforcesOwnerOrAdminAndAudits() {
        Workspace ws = new Workspace();
        ws.setId("ws-1");
        ws.setName("Core Banking");
        when(workspaceRepository.findById("ws-1")).thenReturn(Optional.of(ws));

        service.delete("ws-1", lead);

        verify(accessService).requireOwnerOrAdmin(ws, lead);
        verify(workspaceRepository).delete(ws);
        verify(auditService).recordSimple(isNull(), eq("u-owner"), eq("WORKSPACE_DELETED"),
                eq("WORKSPACE"), eq("ws-1"), anyMap());
    }

    @Test
    void deleteThrowsNotFoundWhenWorkspaceMissing() {
        when(workspaceRepository.findById("ws-missing")).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> service.delete("ws-missing", lead));
    }

    @Test
    void listForUserReturnsAllWorkspacesForAdmin() {
        UserPrincipal admin = new UserPrincipal("u-admin", "Admin", "admin@apiguardian-demo.internal", "hash", "ADMIN", true);
        Workspace ws = new Workspace();
        ws.setId("ws-1");
        ws.setName("All WS");
        when(workspaceRepository.findAll()).thenReturn(List.of(ws));
        when(memberRepository.countByWorkspaceId("ws-1")).thenReturn(3L);

        List<WorkspaceDtos.WorkspaceResponse> res = service.listForUser(admin);

        assertEquals(1, res.size());
        assertEquals("ADMIN", res.get(0).userRole());
        verifyNoInteractions(accessService);
    }
}
