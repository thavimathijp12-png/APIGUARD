package com.apiguard.incident;

import com.apiguard.audit.AuditService;
import com.apiguard.common.BadRequestException;
import com.apiguard.common.ForbiddenException;
import com.apiguard.common.ResourceNotFoundException;
import com.apiguard.endpoint.ApiEndpoint;
import com.apiguard.endpoint.ApiEndpointRepository;
import com.apiguard.notification.NotificationService;
import com.apiguard.security.UserPrincipal;
import com.apiguard.workspace.WorkspaceAccessService;
import com.apiguard.workspace.WorkspaceMemberRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class IncidentServiceTest {

    @Mock private IncidentRepository incidentRepository;
    @Mock private IncidentCommentRepository commentRepository;
    @Mock private IncidentTimelineRepository timelineRepository;
    @Mock private ApiEndpointRepository endpointRepository;
    @Mock private WorkspaceMemberRepository memberRepository;
    @Mock private WorkspaceAccessService accessService;
    @Mock private NotificationService notificationService;
    @Mock private AuditService auditService;

    @InjectMocks
    private IncidentService incidentService;

    @Test
    void avoidsDuplicateAutomatedIncidentWhenOpenOneExists() {
        Incident existing = new Incident();
        existing.setId("inc-existing");
        existing.setStatus("Open");

        when(incidentRepository.findFirstByWorkspaceIdAndApiEndpointIdAndStatusNot("ws-1", "api-1", "Resolved"))
                .thenReturn(Optional.of(existing));

        Incident result = incidentService.createAutomatedIncident("ws-1", "api-1", "Payments", "502", 3);
        assertEquals("inc-existing", result.getId());
        verify(incidentRepository, never()).save(any());
    }

    @Test
    void resolvesAndReopensIncidentProperly() {
        UserPrincipal user = new UserPrincipal("u-1", "Alice", "a@example.com", "h", "DEVELOPER", true);
        Incident inc = new Incident();
        inc.setId("inc-1");
        inc.setWorkspaceId("ws-1");
        inc.setTitle("Timeout");
        inc.setStatus("Open");

        when(incidentRepository.findByIdAndWorkspaceId("inc-1", "ws-1")).thenReturn(Optional.of(inc));
        when(incidentRepository.save(any(Incident.class))).thenAnswer(inv -> inv.getArgument(0));

        IncidentDtos.IncidentResponse resolved = incidentService.resolve("ws-1", "inc-1", user);
        assertEquals("Resolved", resolved.status());
        assertNotNull(resolved.resolvedAt());

        IncidentDtos.IncidentResponse reopened = incidentService.reopen("ws-1", "inc-1", user);
        assertEquals("Open", reopened.status());
        assertNull(reopened.resolvedAt());
    }

    @Test
    void resolveChecksMembershipBeforeFetchingIncident() {
        UserPrincipal outsider = new UserPrincipal("u-2", "Bob", "b@example.com", "h", "DEVELOPER", true);
        doThrow(new ForbiddenException("Access denied to this workspace"))
                .when(accessService).requireMember("ws-other", outsider);

        assertThrows(ForbiddenException.class, () -> incidentService.resolve("ws-other", "inc-1", outsider));
        verifyNoInteractions(incidentRepository);
    }

    @Test
    void reopenChecksMembershipBeforeFetchingIncident() {
        UserPrincipal outsider = new UserPrincipal("u-2", "Bob", "b@example.com", "h", "DEVELOPER", true);
        doThrow(new ForbiddenException("Access denied to this workspace"))
                .when(accessService).requireMember("ws-other", outsider);

        assertThrows(ForbiddenException.class, () -> incidentService.reopen("ws-other", "inc-1", outsider));
        verifyNoInteractions(incidentRepository);
    }

    @Test
    void createRejectsCrossWorkspaceEndpoint() {
        UserPrincipal user = new UserPrincipal("u-1", "Alice", "a@example.com", "h", "DEVELOPER", true);
        when(endpointRepository.findByIdAndWorkspaceId("ep-other", "ws-1")).thenReturn(Optional.empty());

        IncidentDtos.CreateIncidentRequest req = new IncidentDtos.CreateIncidentRequest(
                "Cross WS", "desc", "ep-other", "High", null);

        assertThrows(ResourceNotFoundException.class, () -> incidentService.create("ws-1", req, user));
        verify(incidentRepository, never()).save(any());
    }

    @Test
    void createRejectsNonMemberAssignee() {
        UserPrincipal user = new UserPrincipal("u-1", "Alice", "a@example.com", "h", "DEVELOPER", true);
        when(memberRepository.existsByWorkspaceIdAndUserId("ws-1", "u-outsider")).thenReturn(false);

        IncidentDtos.CreateIncidentRequest req = new IncidentDtos.CreateIncidentRequest(
                "Bad Assignee", "desc", null, "Medium", "u-outsider");

        BadRequestException ex = assertThrows(BadRequestException.class, () -> incidentService.create("ws-1", req, user));
        assertEquals("INVALID_ASSIGNEE", ex.getCode());
        verify(incidentRepository, never()).save(any());
    }

    @Test
    void createSucceedsForSameWorkspaceEndpointAndMemberAssignee() {
        UserPrincipal user = new UserPrincipal("u-1", "Alice", "a@example.com", "h", "DEVELOPER", true);
        when(endpointRepository.findByIdAndWorkspaceId("ep-1", "ws-1")).thenReturn(Optional.of(new ApiEndpoint()));
        when(memberRepository.existsByWorkspaceIdAndUserId("ws-1", "u-2")).thenReturn(true);
        when(incidentRepository.save(any(Incident.class))).thenAnswer(inv -> {
            Incident i = inv.getArgument(0);
            i.setId("inc-new");
            return i;
        });

        IncidentDtos.CreateIncidentRequest req = new IncidentDtos.CreateIncidentRequest(
                "Latency Spike", "desc", "ep-1", "High", "u-2");

        IncidentDtos.IncidentResponse res = incidentService.create("ws-1", req, user);
        assertEquals("inc-new", res.id());
        assertEquals("ep-1", res.apiEndpointId());
        assertEquals("u-2", res.assignedTo());
    }

    @Test
    void updateRejectsNonMemberAssignee() {
        UserPrincipal user = new UserPrincipal("u-1", "Alice", "a@example.com", "h", "DEVELOPER", true);
        Incident inc = new Incident();
        inc.setId("inc-1");
        inc.setWorkspaceId("ws-1");
        inc.setStatus("Open");
        inc.setSeverity("High");
        when(incidentRepository.findByIdAndWorkspaceId("inc-1", "ws-1")).thenReturn(Optional.of(inc));
        when(memberRepository.existsByWorkspaceIdAndUserId("ws-1", "u-outsider")).thenReturn(false);

        IncidentDtos.UpdateIncidentRequest req = new IncidentDtos.UpdateIncidentRequest(
                null, null, null, null, "u-outsider");

        BadRequestException ex = assertThrows(BadRequestException.class, () -> incidentService.update("ws-1", "inc-1", req, user));
        assertEquals("INVALID_ASSIGNEE", ex.getCode());
        verify(incidentRepository, never()).save(any());
    }

    @Test
    void updateAllowsSameWorkspaceMemberAssignee() {
        UserPrincipal user = new UserPrincipal("u-1", "Alice", "a@example.com", "h", "DEVELOPER", true);
        Incident inc = new Incident();
        inc.setId("inc-1");
        inc.setWorkspaceId("ws-1");
        inc.setStatus("Open");
        inc.setSeverity("High");
        when(incidentRepository.findByIdAndWorkspaceId("inc-1", "ws-1")).thenReturn(Optional.of(inc));
        when(memberRepository.existsByWorkspaceIdAndUserId("ws-1", "u-2")).thenReturn(true);
        when(incidentRepository.save(any(Incident.class))).thenAnswer(inv -> inv.getArgument(0));

        IncidentDtos.UpdateIncidentRequest req = new IncidentDtos.UpdateIncidentRequest(
                null, null, null, null, "u-2");

        IncidentDtos.IncidentResponse res = incidentService.update("ws-1", "inc-1", req, user);
        assertEquals("u-2", res.assignedTo());
    }
}
