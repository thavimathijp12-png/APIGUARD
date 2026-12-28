package com.apiguard.notification;

import com.apiguard.common.ResourceNotFoundException;
import com.apiguard.workspace.WorkspaceMemberRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class NotificationServiceTest {

    @Mock private NotificationRepository notificationRepository;
    @Mock private NotificationPreferenceRepository preferenceRepository;
    @Mock private WorkspaceMemberRepository memberRepository;

    @InjectMocks private NotificationService notificationService;

    @Test
    void markRead_unreadNotification_marksReadAndSetsTimestamp() {
        Notification n = new Notification();
        n.setId("n-1");
        n.setUserId("u-1");
        n.setRead(false);
        when(notificationRepository.findByIdAndUserId("n-1", "u-1")).thenReturn(Optional.of(n));

        var res = notificationService.markRead("u-1", "n-1");

        assertTrue(res.read());
        assertNotNull(n.getReadAt());
        verify(notificationRepository).save(n);
    }

    @Test
    void markRead_otherUserNotification_throwsNotFound() {
        when(notificationRepository.findByIdAndUserId("n-1", "other")).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> notificationService.markRead("other", "n-1"));
        verify(notificationRepository, never()).save(any());
    }

    @Test
    void unreadCount_delegatesToRepository() {
        when(notificationRepository.countByUserIdAndReadFalse("u-1")).thenReturn(7L);
        assertEquals(7L, notificationService.unreadCount("u-1"));
    }

    @Test
    void markAllRead_delegatesToRepository() {
        when(notificationRepository.markAllRead(eq("u-1"), any(Instant.class))).thenReturn(3);
        assertEquals(3, notificationService.markAllRead("u-1"));
    }

    @Test
    void getPreferences_whenMissing_returnsDefaults() {
        when(preferenceRepository.findByWorkspaceIdAndUserId("ws-1", "u-1")).thenReturn(Optional.empty());
        var prefs = notificationService.getPreferences("ws-1", "u-1");
        assertEquals("ws-1", prefs.workspaceId());
    }
}
