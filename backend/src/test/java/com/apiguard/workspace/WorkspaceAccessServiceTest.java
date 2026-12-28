package com.apiguard.workspace;

import com.apiguard.common.ForbiddenException;
import com.apiguard.security.UserPrincipal;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class WorkspaceAccessServiceTest {

    @Mock
    private WorkspaceRepository workspaceRepository;

    @Mock
    private WorkspaceMemberRepository memberRepository;

    @InjectMocks
    private WorkspaceAccessService accessService;

    @Test
    void blocksCrossWorkspaceAccessForNonMember() {
        Workspace ws = new Workspace();
        ws.setId("ws-other");
        ws.setOwnerId("owner-1");
        UserPrincipal outsider = new UserPrincipal("user-2", "Bob", "bob@example.com", "h", "DEVELOPER", true);

        when(workspaceRepository.findById("ws-other")).thenReturn(Optional.of(ws));
        when(memberRepository.existsByWorkspaceIdAndUserId("ws-other", "user-2")).thenReturn(false);

        assertThrows(ForbiddenException.class, () -> accessService.requireMember("ws-other", outsider));
    }

    @Test
    void allowsMemberAccessToOwnWorkspace() {
        Workspace ws = new Workspace();
        ws.setId("ws-1");
        ws.setOwnerId("owner-1");
        UserPrincipal member = new UserPrincipal("user-1", "Alice", "alice@example.com", "h", "DEVELOPER", true);

        when(workspaceRepository.findById("ws-1")).thenReturn(Optional.of(ws));
        when(memberRepository.existsByWorkspaceIdAndUserId("ws-1", "user-1")).thenReturn(true);

        assertEquals("ws-1", accessService.requireMember("ws-1", member).getId());
    }

    @Test
    void preventsNonOwnerNonAdminFromDeletingWorkspace() {
        Workspace ws = new Workspace();
        ws.setId("ws-1");
        ws.setOwnerId("owner-1");
        UserPrincipal lead = new UserPrincipal("user-2", "Lead", "lead@example.com", "h", "TEAM_LEAD", true);

        assertThrows(ForbiddenException.class, () -> accessService.requireOwnerOrAdmin(ws, lead));
    }
}
