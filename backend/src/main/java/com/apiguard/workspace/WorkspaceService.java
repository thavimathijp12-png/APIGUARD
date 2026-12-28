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
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class WorkspaceService {

    private final WorkspaceRepository workspaceRepository;
    private final WorkspaceMemberRepository memberRepository;
    private final WorkspaceInvitationRepository invitationRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final WorkspaceAccessService accessService;
    private final AuditService auditService;
    private final JsonUtils jsonUtils;
    private final JwtService jwtService;
    private final SecureRandom secureRandom = new SecureRandom();

    public WorkspaceService(WorkspaceRepository workspaceRepository,
                            WorkspaceMemberRepository memberRepository,
                            WorkspaceInvitationRepository invitationRepository,
                            UserRepository userRepository,
                            RoleRepository roleRepository,
                            WorkspaceAccessService accessService,
                            AuditService auditService,
                            JsonUtils jsonUtils,
                            JwtService jwtService) {
        this.workspaceRepository = workspaceRepository;
        this.memberRepository = memberRepository;
        this.invitationRepository = invitationRepository;
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.accessService = accessService;
        this.auditService = auditService;
        this.jsonUtils = jsonUtils;
        this.jwtService = jwtService;
    }

    @Transactional
    public Workspace createDefaultWorkspaceForUser(User user) {
        String baseName = user.getFullName() + " Workspace";
        return createWorkspaceInternal(baseName, "Default personal workspace", "production", user);
    }

    @Transactional
    public WorkspaceDtos.WorkspaceResponse create(WorkspaceDtos.CreateWorkspaceRequest request, UserPrincipal principal) {
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", principal.getId()));
        Workspace saved = createWorkspaceInternal(
                request.name().trim(),
                request.description(),
                request.defaultEnvironment() != null && !request.defaultEnvironment().isBlank()
                        ? request.defaultEnvironment().trim() : "production",
                user
        );
        auditService.recordSimple(saved.getId(), user.getId(), "WORKSPACE_CREATED", "WORKSPACE", saved.getId(),
                Map.of("name", saved.getName(), "slug", saved.getSlug()));
        return toResponse(saved, RoleName.TEAM_LEAD.name());
    }

    private Workspace createWorkspaceInternal(String name, String description, String defaultEnv, User owner) {
        Workspace ws = new Workspace();
        ws.setName(name);
        ws.setSlug(generateUniqueSlug(name));
        ws.setDescription(description);
        ws.setOwnerId(owner.getId());
        ws.setDefaultEnvironment(defaultEnv);
        ws.setSettingsJson(jsonUtils.toJson(Map.of("defaultTimeoutMs", 10000, "retentionDays", 90)));
        Workspace saved = workspaceRepository.save(ws);

        Role ownerRole = roleRepository.findByNameIgnoreCase(RoleName.TEAM_LEAD.name())
                .orElseThrow(() -> new ResourceNotFoundException("Role TEAM_LEAD not found"));

        WorkspaceMember member = new WorkspaceMember();
        member.setWorkspaceId(saved.getId());
        member.setUser(owner);
        member.setRole(ownerRole);
        member.setStatus("ACTIVE");
        member.setInvitedBy(owner.getId());
        memberRepository.save(member);
        return saved;
    }

    @Transactional(readOnly = true)
    public List<WorkspaceDtos.WorkspaceResponse> listForUser(UserPrincipal principal) {
        if (RoleName.ADMIN.name().equals(principal.getRoleName())) {
            return workspaceRepository.findAll().stream()
                    .map(ws -> toResponse(ws, RoleName.ADMIN.name()))
                    .toList();
        }
        return memberRepository.findByUserId(principal.getId()).stream()
                .map(m -> {
                    Workspace ws = workspaceRepository.findById(m.getWorkspaceId()).orElse(null);
                    if (ws == null) return null;
                    return toResponse(ws, m.getRole().getName());
                })
                .filter(r -> r != null)
                .toList();
    }

    @Transactional(readOnly = true)
    public WorkspaceDtos.WorkspaceResponse getById(String workspaceId, UserPrincipal principal) {
        Workspace ws = accessService.requireMember(workspaceId, principal);
        String role = memberRepository.findByWorkspaceIdAndUserId(workspaceId, principal.getId())
                .map(m -> m.getRole().getName())
                .orElse(principal.getRoleName());
        return toResponse(ws, role);
    }

    @Transactional
    public WorkspaceDtos.WorkspaceResponse update(String workspaceId,
                                                  WorkspaceDtos.UpdateWorkspaceRequest request,
                                                  UserPrincipal principal) {
        Workspace ws = accessService.requireRole(workspaceId, principal, RoleName.ADMIN, RoleName.TEAM_LEAD);
        ws.setName(request.name().trim());
        ws.setDescription(request.description());
        if (request.defaultEnvironment() != null && !request.defaultEnvironment().isBlank()) {
            ws.setDefaultEnvironment(request.defaultEnvironment().trim());
        }
        if (request.settings() != null) {
            ws.setSettingsJson(jsonUtils.toJson(request.settings()));
        }
        Workspace saved = workspaceRepository.save(ws);
        auditService.recordSimple(workspaceId, principal.getId(), "WORKSPACE_UPDATED", "WORKSPACE", workspaceId,
                Map.of("name", saved.getName()));
        return toResponse(saved, principal.getRoleName());
    }

    @Transactional
    public void delete(String workspaceId, UserPrincipal principal) {
        Workspace ws = workspaceRepository.findById(workspaceId)
                .orElseThrow(() -> new ResourceNotFoundException("Workspace", workspaceId));
        accessService.requireOwnerOrAdmin(ws, principal);
        workspaceRepository.delete(ws);
        auditService.recordSimple(null, principal.getId(), "WORKSPACE_DELETED", "WORKSPACE", workspaceId,
                Map.of("name", ws.getName()));
    }

    @Transactional(readOnly = true)
    public List<WorkspaceDtos.WorkspaceMemberResponse> listMembers(String workspaceId, UserPrincipal principal) {
        accessService.requireMember(workspaceId, principal);
        return memberRepository.findByWorkspaceIdOrderByJoinedAtAsc(workspaceId).stream()
                .map(this::toMemberResponse)
                .toList();
    }

    @Transactional
    public WorkspaceDtos.WorkspaceMemberResponse addMember(String workspaceId,
                                                           WorkspaceDtos.AddMemberRequest request,
                                                           UserPrincipal principal) {
        accessService.requireRole(workspaceId, principal, RoleName.ADMIN, RoleName.TEAM_LEAD);
        User target = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new ResourceNotFoundException("No registered user found with email: " + request.email()));
        if (memberRepository.existsByWorkspaceIdAndUserId(workspaceId, target.getId())) {
            throw new ConflictException("User is already a member of this workspace");
        }
        Role role = resolveRole(request.role());
        WorkspaceMember member = new WorkspaceMember();
        member.setWorkspaceId(workspaceId);
        member.setUser(target);
        member.setRole(role);
        member.setStatus("ACTIVE");
        member.setInvitedBy(principal.getId());
        WorkspaceMember saved = memberRepository.save(member);
        auditService.recordSimple(workspaceId, principal.getId(), "WORKSPACE_MEMBER_ADDED", "WORKSPACE_MEMBER",
                saved.getId(), Map.of("memberEmail", target.getEmail(), "role", role.getName()));
        return toMemberResponse(saved);
    }

    @Transactional
    public WorkspaceDtos.WorkspaceMemberResponse updateMemberRole(String workspaceId, String memberId,
                                                                  WorkspaceDtos.UpdateMemberRoleRequest request,
                                                                  UserPrincipal principal) {
        accessService.requireRole(workspaceId, principal, RoleName.ADMIN, RoleName.TEAM_LEAD);
        WorkspaceMember member = memberRepository.findById(memberId)
                .filter(m -> m.getWorkspaceId().equals(workspaceId))
                .orElseThrow(() -> new ResourceNotFoundException("WorkspaceMember", memberId));
        Role role = resolveRole(request.role());
        member.setRole(role);
        WorkspaceMember saved = memberRepository.save(member);
        auditService.recordSimple(workspaceId, principal.getId(), "WORKSPACE_MEMBER_ROLE_UPDATED", "WORKSPACE_MEMBER",
                saved.getId(), Map.of("memberUserId", saved.getUser().getId(), "role", role.getName()));
        return toMemberResponse(saved);
    }

    @Transactional
    public void removeMember(String workspaceId, String memberId, UserPrincipal principal) {
        Workspace ws = accessService.requireRole(workspaceId, principal, RoleName.ADMIN, RoleName.TEAM_LEAD);
        WorkspaceMember member = memberRepository.findById(memberId)
                .filter(m -> m.getWorkspaceId().equals(workspaceId))
                .orElseThrow(() -> new ResourceNotFoundException("WorkspaceMember", memberId));
        if (ws.getOwnerId().equals(member.getUser().getId())) {
            throw new BadRequestException("CANNOT_REMOVE_OWNER", "The workspace owner cannot be removed");
        }
        memberRepository.delete(member);
        auditService.recordSimple(workspaceId, principal.getId(), "WORKSPACE_MEMBER_REMOVED", "WORKSPACE_MEMBER",
                memberId, Map.of("memberUserId", member.getUser().getId()));
    }

    @Transactional(readOnly = true)
    public List<WorkspaceDtos.InvitationResponse> listInvitations(String workspaceId, UserPrincipal principal) {
        accessService.requireMember(workspaceId, principal);
        return invitationRepository.findByWorkspaceIdOrderByCreatedAtDesc(workspaceId).stream()
                .map(this::toInvitationResponse)
                .toList();
    }

    @Transactional
    public WorkspaceDtos.InvitationResponse createInvitation(String workspaceId,
                                                             WorkspaceDtos.CreateInvitationRequest request,
                                                             UserPrincipal principal) {
        accessService.requireRole(workspaceId, principal, RoleName.ADMIN, RoleName.TEAM_LEAD);
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (invitationRepository.existsByWorkspaceIdAndEmailIgnoreCaseAndStatus(workspaceId, email, "PENDING")) {
            throw new ConflictException("A pending invitation already exists for " + email);
        }
        Role role = resolveRole(request.role());
        byte[] tokenBytes = new byte[32];
        secureRandom.nextBytes(tokenBytes);
        String rawToken = Base64.getUrlEncoder().withoutPadding().encodeToString(tokenBytes);

        WorkspaceInvitation invitation = new WorkspaceInvitation();
        invitation.setWorkspaceId(workspaceId);
        invitation.setEmail(email);
        invitation.setRole(role);
        invitation.setInvitedBy(principal.getId());
        invitation.setTokenHash(jwtService.hashToken(rawToken));
        invitation.setStatus("PENDING");
        invitation.setExpiresAt(Instant.now().plus(7, ChronoUnit.DAYS));

        WorkspaceInvitation saved = invitationRepository.save(invitation);
        auditService.recordSimple(workspaceId, principal.getId(), "WORKSPACE_INVITATION_CREATED", "INVITATION",
                saved.getId(), Map.of("email", email, "role", role.getName()));
        return toInvitationResponse(saved);
    }

    private Role resolveRole(String roleInput) {
        try {
            RoleName roleName = RoleName.fromString(roleInput);
            return roleRepository.findByNameIgnoreCase(roleName.name())
                    .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + roleName.name()));
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("INVALID_ROLE", "Unsupported role: " + roleInput);
        }
    }

    private String generateUniqueSlug(String name) {
        String base = name.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
        if (base.isBlank()) base = "workspace";
        String candidate = base;
        int suffix = 1;
        while (workspaceRepository.existsBySlug(candidate)) {
            candidate = base + "-" + suffix++;
        }
        return candidate;
    }

    private WorkspaceDtos.WorkspaceResponse toResponse(Workspace ws, String userRole) {
        long members = memberRepository.countByWorkspaceId(ws.getId());
        return new WorkspaceDtos.WorkspaceResponse(
                ws.getId(),
                ws.getName(),
                ws.getSlug(),
                ws.getDescription(),
                ws.getOwnerId(),
                ws.getDefaultEnvironment(),
                jsonUtils.toObjectMap(ws.getSettingsJson()),
                userRole,
                members,
                ws.getCreatedAt(),
                ws.getUpdatedAt()
        );
    }

    private WorkspaceDtos.WorkspaceMemberResponse toMemberResponse(WorkspaceMember m) {
        User u = m.getUser();
        return new WorkspaceDtos.WorkspaceMemberResponse(
                m.getId(),
                m.getWorkspaceId(),
                u.getId(),
                u.getFullName(),
                u.getEmail(),
                m.getRole().getName(),
                m.getStatus(),
                u.getJobTitle(),
                m.getJoinedAt()
        );
    }

    private WorkspaceDtos.InvitationResponse toInvitationResponse(WorkspaceInvitation inv) {
        return new WorkspaceDtos.InvitationResponse(
                inv.getId(),
                inv.getWorkspaceId(),
                inv.getEmail(),
                inv.getRole().getName(),
                inv.getStatus(),
                inv.getInvitedBy(),
                inv.getExpiresAt(),
                inv.getCreatedAt()
        );
    }
}
