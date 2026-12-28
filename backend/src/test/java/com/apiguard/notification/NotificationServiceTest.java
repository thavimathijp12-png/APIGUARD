package com.apiguard.notification;

import com.apiguard.common.PagedResponse;
import com.apiguard.common.ResourceNotFoundException;
import com.apiguard.user.User;
import com.apiguard.workspace.WorkspaceMember;
import com.apiguard.workspace.WorkspaceMemberRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class NotificationServiceTest {

    @Mock private NotificationRepository notificationRepository;
    @Mock private NotificationPreferenceRepository preferenceRepository;
    @Mock private WorkspaceMemberRepository memberRepository;

    private NotificationService service;

    @BeforeEach
    void setUp() {
        service = new NotificationService(notificationRepository, preferenceRepository, memberRepository);
    }

    @Test
    void notifyWorkspaceMembersRespectsPreferences() {
        User u1 = new User(); u1.setId("u-1");
        User u2 = new User(); u2.setId("u-2");
        WorkspaceMember m1 = new WorkspaceMember(); m1.setUser(u1);
        WorkspaceMember m2 = new WorkspaceMember(); m2.setUser(u2);

        NotificationPreference optedOut = new NotificationPreference();
        optedOut.setIncidentAlerts(false);

        when(memberRepository.findByWorkspaceIdOrderByJoinedAtAsc("ws-1")).thenReturn(List.of(m1, m2));
        when(preferenceRepository.findByWorkspaceIdAndUserId("ws-1", "u-1")).thenReturn(Optional.of(optedOut));
        when(preferenceRepository.findByWorkspaceIdAndUserId("ws-1", "u-2")).thenReturn(Optional.empty());

        service.notifyWorkspaceMembers("ws-1", "INCIDENT_CREATED", "Spike", "Latency high", "incident", "inc-1");

        verify(notificationRepository, times(1)).save(argThat(n -> "u-2".equals(n.getUserId())));
    }

    @Test
    void listForUserClampsPageAndSize() {
        Notification n = new Notification();
        n.setId("n-1");
        n.setUserId("u-1");
        n.setWorkspaceId("ws-1");
        when(notificationRepository.findByUserIdAndReadFalseOrderByCreatedAtDesc(eq("u-1"), eq(PageRequest.of(0, 100))))
                .thenReturn(new PageImpl<>(List.of(n), PageRequest.of(0, 100), 1));

        PagedResponse<NotificationDtos.NotificationResponse> res = service.listForUser("u-1", true, -5, 999);

        assertEquals(1, res.getContent().size());
        assertEquals(100, res.getSize());
    }

    @Test
    void markReadThrowsWhenNotOwnedByUser() {
        when(notificationRepository.findByIdAndUserId("n-99", "u-1")).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> service.markRead("u-1", "n-99"));
    }

    @Test
    void markReadMarksUnreadNotificationAndSetsReadAt() {
        Notification n = new Notification();
        n.setId("n-1");
        n.setUserId("u-1");
        n.setRead(false);
        when(notificationRepository.findByIdAndUserId("n-1", "u-1")).thenReturn(Optional.of(n));

        NotificationDtos.NotificationResponse res = service.markRead("u-1", "n-1");

        assertTrue(res.read());
        assertNotNull(res.readAt());
        verify(notificationRepository).save(n);
    }

    @Test
    void unreadCountDelegatesToRepository() {
        when(notificationRepository.countByUserIdAndReadFalse("u-1")).thenReturn(4L);
        assertEquals(4L, service.unreadCount("u-1"));
    }

    @Test
    void updatePreferencesCreatesNewWhenMissing() {
        when(preferenceRepository.findByWorkspaceIdAndUserId("ws-1", "u-1")).thenReturn(Optional.empty());
        when(preferenceRepository.save(any(NotificationPreference.class))).thenAnswer(inv -> inv.getArgument(0));

        NotificationDtos.NotificationPreferencesDto res = service.updatePreferences(
                "ws-1", "u-1", new NotificationDtos.UpdateNotificationPreferencesRequest(true, false, true, false, true));

        assertTrue(res.emailEnabled());
        assertFalse(res.incidentAlerts());
        assertTrue(res.monitoringAlerts());
        assertFalse(res.testFailureAlerts());
        assertTrue(res.weeklyReportEnabled());
    }
}
