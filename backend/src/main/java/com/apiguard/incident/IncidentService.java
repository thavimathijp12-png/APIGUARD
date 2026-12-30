package com.apiguard.incident;

import com.apiguard.audit.AuditService;
import com.apiguard.common.BadRequestException;
import com.apiguard.common.PagedResponse;
import com.apiguard.common.ResourceNotFoundException;
import com.apiguard.endpoint.ApiEndpointRepository;
import com.apiguard.notification.NotificationService;
import com.apiguard.security.RoleName;
import com.apiguard.security.UserPrincipal;
import com.apiguard.workspace.WorkspaceAccessService;
import com.apiguard.workspace.WorkspaceMemberRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@Service
public class IncidentService {

    private final IncidentRepository incidentRepository;
    private final IncidentCommentRepository commentRepository;
    private final IncidentTimelineRepository timelineRepository;
    private final ApiEndpointRepository endpointRepository;
    private final WorkspaceMemberRepository memberRepository;
    private final WorkspaceAccessService accessService;
    private final NotificationService notificationService;
    private final AuditService auditService;

    public IncidentService(IncidentRepository incidentRepository,
                           IncidentCommentRepository commentRepository,
                           IncidentTimelineRepository timelineRepository,
                           ApiEndpointRepository endpointRepository,
                           WorkspaceMemberRepository memberRepository,
                           WorkspaceAccessService accessService,
                           NotificationService notificationService,
                           AuditService auditService) {
        this.incidentRepository = incidentRepository;
        this.commentRepository = commentRepository;
        this.timelineRepository = timelineRepository;
        this.endpointRepository = endpointRepository;
        this.memberRepository = memberRepository;
        this.accessService = accessService;
        this.notificationService = notificationService;
        this.auditService = auditService;
    }

    @Transactional
    public IncidentDtos.IncidentResponse create(String workspaceId,
                                                IncidentDtos.CreateIncidentRequest req,
                                                UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        IncidentSeverity severity = parseSeverity(req.severity());
        String apiEndpointId = blankToNull(req.apiEndpointId());
        String assignedTo = blankToNull(req.assignedTo());
        validateEndpointOwnership(workspaceId, apiEndpointId);
        validateAssigneeMembership(workspaceId, assignedTo);

        Incident inc = new Incident();
        inc.setWorkspaceId(workspaceId);
        inc.setApiEndpointId(apiEndpointId);
        inc.setTitle(req.title().trim());
        inc.setDescription(req.description());
        inc.setSeverity(severity.name());
        inc.setStatus(IncidentStatus.Open.name());
        inc.setSource("MANUAL");
        inc.setAssignedTo(assignedTo);
        inc.setReportedBy(user.getId());
        Incident saved = incidentRepository.save(inc);

        recordTimeline(saved.getId(), user.getId(), "CREATED", "Incident created with severity " + severity.name(),
                null, IncidentStatus.Open.name());
        notificationService.notifyWorkspaceMembers(
                workspaceId, "INCIDENT_CREATED", "New Incident: " + saved.getTitle(),
                "Severity: " + saved.getSeverity(), "INCIDENT", saved.getId()
        );
        auditService.recordSimple(workspaceId, user.getId(), "INCIDENT_CREATED", "INCIDENT", saved.getId(),
                Map.of("title", saved.getTitle(), "severity", saved.getSeverity()));
        return toResponse(saved);
    }

    @Transactional
    public Incident createAutomatedIncident(String workspaceId, String apiEndpointId,
                                            String endpointName, String errorDetails, int failureCount) {
        // Avoid duplicate open incidents for the same endpoint
        var existing = incidentRepository.findFirstByWorkspaceIdAndApiEndpointIdAndStatusNot(
                workspaceId, apiEndpointId, IncidentStatus.Resolved.name());
        if (existing.isPresent()) {
            return existing.get();
        }

        Incident inc = new Incident();
        inc.setWorkspaceId(workspaceId);
        inc.setApiEndpointId(apiEndpointId);
        inc.setTitle("Repeated health check failures: " + endpointName);
        inc.setDescription("Automated incident triggered after " + failureCount
                + " consecutive failed monitoring checks. Latest error: " + errorDetails);
        inc.setSeverity(IncidentSeverity.High.name());
        inc.setStatus(IncidentStatus.Open.name());
        inc.setSource("MONITORING");
        Incident saved = incidentRepository.save(inc);

        recordTimeline(saved.getId(), null, "AUTO_CREATED",
                "Automatically created by monitoring engine after " + failureCount + " consecutive failures",
                null, IncidentStatus.Open.name());
        notificationService.notifyWorkspaceMembers(
                workspaceId, "MONITORING_FAILURE", "Monitoring Alert: " + endpointName,
                failureCount + " consecutive failures detected. Incident opened automatically.",
                "INCIDENT", saved.getId()
        );
        return saved;
    }

    @Transactional(readOnly = true)
    public PagedResponse<IncidentDtos.IncidentResponse> list(String workspaceId, String status, String severity,
                                                             int page, int size, UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        int safeSize = Math.min(Math.max(size, 1), 100);
        PageRequest pr = PageRequest.of(Math.max(page, 0), safeSize);
        Page<Incident> result;
        if (status != null && !status.isBlank()) {
            result = incidentRepository.findByWorkspaceIdAndStatusIgnoreCaseOrderByCreatedAtDesc(workspaceId, status.trim(), pr);
        } else if (severity != null && !severity.isBlank()) {
            result = incidentRepository.findByWorkspaceIdAndSeverityIgnoreCaseOrderByCreatedAtDesc(workspaceId, severity.trim(), pr);
        } else {
            result = incidentRepository.findByWorkspaceIdOrderByCreatedAtDesc(workspaceId, pr);
        }
        return PagedResponse.from(result.map(this::toResponse));
    }

    @Transactional(readOnly = true)
    public List<IncidentDtos.IncidentResponse> recent(String workspaceId, UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        return incidentRepository.findTop10ByWorkspaceIdOrderByCreatedAtDesc(workspaceId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public IncidentDtos.IncidentDetailResponse getDetail(String workspaceId, String id, UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        Incident inc = incidentRepository.findByIdAndWorkspaceId(id, workspaceId)
                .orElseThrow(() -> new ResourceNotFoundException("Incident", id));
        List<IncidentDtos.CommentResponse> comments = commentRepository.findByIncidentIdOrderByCreatedAtAsc(id).stream()
                .map(c -> new IncidentDtos.CommentResponse(c.getId(), c.getIncidentId(), c.getUserId(),
                        c.getComment(), c.isSystemEvent(), c.getCreatedAt()))
                .toList();
        List<IncidentDtos.TimelineEventResponse> timeline = timelineRepository.findByIncidentIdOrderByCreatedAtAsc(id).stream()
                .map(t -> new IncidentDtos.TimelineEventResponse(t.getId(), t.getIncidentId(), t.getActorId(),
                        t.getEventType(), t.getMessage(), t.getOldValue(), t.getNewValue(), t.getCreatedAt()))
                .toList();
        return new IncidentDtos.IncidentDetailResponse(toResponse(inc), comments, timeline);
    }

    @Transactional
    public IncidentDtos.IncidentResponse update(String workspaceId, String id,
                                                IncidentDtos.UpdateIncidentRequest req, UserPrincipal user) {
        accessService.requireRole(workspaceId, user, RoleName.ADMIN, RoleName.TEAM_LEAD, RoleName.DEVELOPER, RoleName.QA_ENGINEER);
        Incident inc = incidentRepository.findByIdAndWorkspaceId(id, workspaceId)
                .orElseThrow(() -> new ResourceNotFoundException("Incident", id));

        if (req.title() != null && !req.title().isBlank()) {
            inc.setTitle(req.title().trim());
        }
        if (req.description() != null) {
            inc.setDescription(req.description());
        }
        if (req.severity() != null && !req.severity().isBlank()) {
            String oldSev = inc.getSeverity();
            String newSev = parseSeverity(req.severity()).name();
            if (!oldSev.equals(newSev)) {
                inc.setSeverity(newSev);
                recordTimeline(id, user.getId(), "SEVERITY_CHANGED",
                        "Severity changed from " + oldSev + " to " + newSev, oldSev, newSev);
            }
        }
        if (req.status() != null && !req.status().isBlank()) {
            String oldStatus = inc.getStatus();
            String newStatus = parseStatus(req.status()).name();
            if (!oldStatus.equals(newStatus)) {
                inc.setStatus(newStatus);
                if (IncidentStatus.Investigating.name().equals(newStatus) && inc.getAcknowledgedAt() == null) {
                    inc.setAcknowledgedAt(Instant.now());
                }
                if (IncidentStatus.Resolved.name().equals(newStatus)) {
                    inc.setResolvedAt(Instant.now());
                }
                recordTimeline(id, user.getId(), "STATUS_CHANGED",
                        "Status changed from " + oldStatus + " to " + newStatus, oldStatus, newStatus);
            }
        }
        if (req.assignedTo() != null) {
            String oldAssignee = inc.getAssignedTo();
            String newAssignee = blankToNull(req.assignedTo());
            validateAssigneeMembership(workspaceId, newAssignee);
            inc.setAssignedTo(newAssignee);
            recordTimeline(id, user.getId(), "ASSIGNED",
                    newAssignee == null ? "Incident unassigned" : "Incident assigned to team member",
                    oldAssignee, newAssignee);
        }

        Incident saved = incidentRepository.save(inc);
        auditService.recordSimple(workspaceId, user.getId(), "INCIDENT_UPDATED", "INCIDENT", saved.getId(),
                Map.of("status", saved.getStatus(), "severity", saved.getSeverity()));
        return toResponse(saved);
    }

    @Transactional
    public IncidentDtos.IncidentResponse resolve(String workspaceId, String id, UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        Incident inc = incidentRepository.findByIdAndWorkspaceId(id, workspaceId)
                .orElseThrow(() -> new ResourceNotFoundException("Incident", id));
        String oldStatus = inc.getStatus();
        inc.setStatus(IncidentStatus.Resolved.name());
        inc.setResolvedAt(Instant.now());
        Incident saved = incidentRepository.save(inc);

        recordTimeline(id, user.getId(), "RESOLVED", "Incident marked as Resolved", oldStatus, IncidentStatus.Resolved.name());
        notificationService.notifyWorkspaceMembers(
                workspaceId, "INCIDENT_RESOLVED", "Incident Resolved: " + saved.getTitle(),
                "Marked resolved by " + user.getFullName(), "INCIDENT", saved.getId()
        );
        auditService.recordSimple(workspaceId, user.getId(), "INCIDENT_RESOLVED", "INCIDENT", id, Map.of());
        return toResponse(saved);
    }

    @Transactional
    public IncidentDtos.IncidentResponse reopen(String workspaceId, String id, UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        Incident inc = incidentRepository.findByIdAndWorkspaceId(id, workspaceId)
                .orElseThrow(() -> new ResourceNotFoundException("Incident", id));
        String oldStatus = inc.getStatus();
        inc.setStatus(IncidentStatus.Open.name());
        inc.setResolvedAt(null);
        Incident saved = incidentRepository.save(inc);

        recordTimeline(id, user.getId(), "REOPENED", "Incident reopened", oldStatus, IncidentStatus.Open.name());
        auditService.recordSimple(workspaceId, user.getId(), "INCIDENT_REOPENED", "INCIDENT", id, Map.of());
        return toResponse(saved);
    }

    @Transactional
    public IncidentDtos.CommentResponse addComment(String workspaceId, String id,
                                                   IncidentDtos.AddCommentRequest req, UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        incidentRepository.findByIdAndWorkspaceId(id, workspaceId)
                .orElseThrow(() -> new ResourceNotFoundException("Incident", id));
        IncidentComment c = new IncidentComment();
        c.setIncidentId(id);
        c.setUserId(user.getId());
        c.setComment(req.comment().trim());
        c.setSystemEvent(false);
        IncidentComment saved = commentRepository.save(c);
        recordTimeline(id, user.getId(), "COMMENT_ADDED", user.getFullName() + " added a comment", null, null);
        return new IncidentDtos.CommentResponse(saved.getId(), saved.getIncidentId(), saved.getUserId(),
                saved.getComment(), saved.isSystemEvent(), saved.getCreatedAt());
    }

    private void recordTimeline(String incidentId, String actorId, String eventType,
                                String message, String oldValue, String newValue) {
        IncidentTimelineEvent e = new IncidentTimelineEvent();
        e.setIncidentId(incidentId);
        e.setActorId(actorId);
        e.setEventType(eventType);
        e.setMessage(message);
        e.setOldValue(oldValue);
        e.setNewValue(newValue);
        timelineRepository.save(e);
    }

    private IncidentSeverity parseSeverity(String raw) {
        try {
            return IncidentSeverity.fromString(raw);
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("INVALID_SEVERITY", e.getMessage());
        }
    }

    private IncidentStatus parseStatus(String raw) {
        try {
            return IncidentStatus.fromString(raw);
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("INVALID_STATUS", e.getMessage());
        }
    }

    private void validateEndpointOwnership(String workspaceId, String apiEndpointId) {
        if (apiEndpointId != null) {
            endpointRepository.findByIdAndWorkspaceId(apiEndpointId, workspaceId)
                    .orElseThrow(() -> new ResourceNotFoundException("ApiEndpoint", apiEndpointId));
        }
    }

    private void validateAssigneeMembership(String workspaceId, String assigneeId) {
        if (assigneeId != null && !memberRepository.existsByWorkspaceIdAndUserId(workspaceId, assigneeId)) {
            throw new BadRequestException("INVALID_ASSIGNEE", "Assignee must be a member of this workspace");
        }
    }

    private String blankToNull(String val) {
        return (val == null || val.isBlank()) ? null : val.trim();
    }

    private IncidentDtos.IncidentResponse toResponse(Incident i) {
        return new IncidentDtos.IncidentResponse(
                i.getId(), i.getWorkspaceId(), i.getApiEndpointId(), i.getTitle(), i.getDescription(),
                i.getSeverity(), i.getStatus(), i.getSource(), i.getAssignedTo(), i.getReportedBy(),
                i.getAcknowledgedAt(), i.getResolvedAt(), i.getCreatedAt(), i.getUpdatedAt()
        );
    }
}
