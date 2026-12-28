package com.apiguard.notification;

import com.apiguard.common.PagedResponse;
import com.apiguard.common.ResourceNotFoundException;
import com.apiguard.workspace.WorkspaceMember;
import com.apiguard.workspace.WorkspaceMemberRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final NotificationPreferenceRepository preferenceRepository;
    private final WorkspaceMemberRepository memberRepository;

    public NotificationService(NotificationRepository notificationRepository,
                               NotificationPreferenceRepository preferenceRepository,
                               WorkspaceMemberRepository memberRepository) {
        this.notificationRepository = notificationRepository;
        this.preferenceRepository = preferenceRepository;
        this.memberRepository = memberRepository;
    }

    @Transactional
    public void notifyWorkspaceMembers(String workspaceId, String type, String title,
                                       String message, String referenceType, String referenceId) {
        List<WorkspaceMember> members = memberRepository.findByWorkspaceIdOrderByJoinedAtAsc(workspaceId);
        for (WorkspaceMember member : members) {
            String userId = member.getUser().getId();
            if (!shouldNotify(workspaceId, userId, type)) {
                continue;
            }
            Notification n = new Notification();
            n.setWorkspaceId(workspaceId);
            n.setUserId(userId);
            n.setType(type);
            n.setTitle(title);
            n.setMessage(message);
            n.setReferenceType(referenceType);
            n.setReferenceId(referenceId);
            notificationRepository.save(n);
        }
    }

    @Transactional
    public void notifyUser(String workspaceId, String userId, String type, String title,
                           String message, String referenceType, String referenceId) {
        Notification n = new Notification();
        n.setWorkspaceId(workspaceId);
        n.setUserId(userId);
        n.setType(type);
        n.setTitle(title);
        n.setMessage(message);
        n.setReferenceType(referenceType);
        n.setReferenceId(referenceId);
        notificationRepository.save(n);
    }

    @Transactional(readOnly = true)
    public PagedResponse<NotificationDtos.NotificationResponse> listForUser(String userId, boolean unreadOnly, int page, int size) {
        int safeSize = Math.min(Math.max(size, 1), 100);
        PageRequest pr = PageRequest.of(Math.max(page, 0), safeSize);
        Page<Notification> p = unreadOnly
                ? notificationRepository.findByUserIdAndReadFalseOrderByCreatedAtDesc(userId, pr)
                : notificationRepository.findByUserIdOrderByCreatedAtDesc(userId, pr);
        return PagedResponse.from(p.map(NotificationDtos.NotificationResponse::from));
    }

    @Transactional(readOnly = true)
    public long unreadCount(String userId) {
        return notificationRepository.countByUserIdAndReadFalse(userId);
    }

    @Transactional
    public NotificationDtos.NotificationResponse markRead(String userId, String notificationId) {
        Notification n = notificationRepository.findByIdAndUserId(notificationId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification", notificationId));
        if (!n.isRead()) {
            n.setRead(true);
            n.setReadAt(Instant.now());
            notificationRepository.save(n);
        }
        return NotificationDtos.NotificationResponse.from(n);
    }

    @Transactional
    public int markAllRead(String userId) {
        return notificationRepository.markAllRead(userId, Instant.now());
    }

    @Transactional(readOnly = true)
    public NotificationDtos.NotificationPreferencesDto getPreferences(String workspaceId, String userId) {
        NotificationPreference pref = preferenceRepository.findByWorkspaceIdAndUserId(workspaceId, userId)
                .orElseGet(() -> {
                    NotificationPreference defaults = new NotificationPreference();
                    defaults.setWorkspaceId(workspaceId);
                    defaults.setUserId(userId);
                    return defaults;
                });
        return toDto(pref);
    }

    @Transactional
    public NotificationDtos.NotificationPreferencesDto updatePreferences(
            String workspaceId, String userId, NotificationDtos.UpdateNotificationPreferencesRequest req) {
        NotificationPreference pref = preferenceRepository.findByWorkspaceIdAndUserId(workspaceId, userId)
                .orElseGet(() -> {
                    NotificationPreference p = new NotificationPreference();
                    p.setWorkspaceId(workspaceId);
                    p.setUserId(userId);
                    return p;
                });
        pref.setEmailEnabled(req.emailEnabled());
        pref.setIncidentAlerts(req.incidentAlerts());
        pref.setMonitoringAlerts(req.monitoringAlerts());
        pref.setTestFailureAlerts(req.testFailureAlerts());
        pref.setWeeklyReportEnabled(req.weeklyReportEnabled());
        return toDto(preferenceRepository.save(pref));
    }

    private boolean shouldNotify(String workspaceId, String userId, String type) {
        return preferenceRepository.findByWorkspaceIdAndUserId(workspaceId, userId)
                .map(pref -> switch (type) {
                    case "INCIDENT_CREATED", "INCIDENT_UPDATED", "INCIDENT_RESOLVED" -> pref.isIncidentAlerts();
                    case "MONITORING_FAILURE", "MONITORING_RECOVERED" -> pref.isMonitoringAlerts();
                    case "TEST_SUITE_FAILED", "TEST_CASE_FAILED" -> pref.isTestFailureAlerts();
                    default -> true;
                })
                .orElse(true);
    }

    private NotificationDtos.NotificationPreferencesDto toDto(NotificationPreference p) {
        return new NotificationDtos.NotificationPreferencesDto(
                p.getWorkspaceId(), p.isEmailEnabled(), p.isIncidentAlerts(),
                p.isMonitoringAlerts(), p.isTestFailureAlerts(), p.isWeeklyReportEnabled(), p.getUpdatedAt()
        );
    }
}
