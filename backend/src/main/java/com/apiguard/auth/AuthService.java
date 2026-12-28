package com.apiguard.auth;

import com.apiguard.audit.AuditService;
import com.apiguard.common.ConflictException;
import com.apiguard.common.ResourceNotFoundException;
import com.apiguard.common.SensitiveDataRedactor;
import com.apiguard.common.UnauthorizedException;
import com.apiguard.security.JwtService;
import com.apiguard.security.RoleName;
import com.apiguard.security.UserPrincipal;
import com.apiguard.user.Role;
import com.apiguard.user.RoleRepository;
import com.apiguard.user.User;
import com.apiguard.user.UserDtos;
import com.apiguard.user.UserRepository;
import com.apiguard.workspace.Workspace;
import com.apiguard.workspace.WorkspaceMember;
import com.apiguard.workspace.WorkspaceMemberRepository;
import com.apiguard.workspace.WorkspaceService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final WorkspaceMemberRepository workspaceMemberRepository;
    private final WorkspaceService workspaceService;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final AuditService auditService;

    public AuthService(UserRepository userRepository,
                       RoleRepository roleRepository,
                       RefreshTokenRepository refreshTokenRepository,
                       WorkspaceMemberRepository workspaceMemberRepository,
                       WorkspaceService workspaceService,
                       PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager,
                       JwtService jwtService,
                       AuditService auditService) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.workspaceMemberRepository = workspaceMemberRepository;
        this.workspaceService = workspaceService;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.auditService = auditService;
    }

    @Transactional
    public AuthDtos.AuthResponse register(AuthDtos.RegisterRequest request, String ipAddress, String userAgent) {
        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ConflictException("An account with this email already exists");
        }

        // First registered user becomes ADMIN; subsequent self-registered users default to DEVELOPER
        boolean isFirstUser = userRepository.count() == 0;
        RoleName assignedRole = isFirstUser ? RoleName.ADMIN : RoleName.DEVELOPER;
        Role role = roleRepository.findByNameIgnoreCase(assignedRole.name())
                .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + assignedRole.name()));

        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(role);
        user.setJobTitle(request.jobTitle());
        user.setActive(true);
        user.setLastLoginAt(Instant.now());
        User savedUser = userRepository.save(user);

        Workspace defaultWorkspace = workspaceService.createDefaultWorkspaceForUser(savedUser);
        auditService.record(defaultWorkspace.getId(), savedUser.getId(), "USER_REGISTERED", "USER",
                savedUser.getId(), Map.of("email", savedUser.getEmail(), "role", role.getName()), ipAddress, userAgent);

        return issueTokens(savedUser, defaultWorkspace.getId(), UUID.randomUUID().toString(), ipAddress, userAgent);
    }

    @Transactional
    public AuthDtos.AuthResponse login(AuthDtos.LoginRequest request, String ipAddress, String userAgent) {
        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.password())
        );

        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password"));
        user.setLastLoginAt(Instant.now());
        userRepository.save(user);

        String defaultWsId = workspaceMemberRepository.findFirstByUserIdOrderByJoinedAtAsc(user.getId())
                .map(WorkspaceMember::getWorkspaceId)
                .orElse(null);

        auditService.record(defaultWsId, user.getId(), "USER_LOGIN", "USER", user.getId(),
                Map.of("email", user.getEmail()), ipAddress, userAgent);

        return issueTokens(user, defaultWsId, UUID.randomUUID().toString(), ipAddress, userAgent);
    }

    @Transactional
    public AuthDtos.AuthResponse refresh(AuthDtos.RefreshRequest request, String ipAddress, String userAgent) {
        String tokenHash = jwtService.hashToken(request.refreshToken().trim());
        RefreshToken existing = refreshTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new UnauthorizedException("Invalid refresh token"));

        if (existing.isRevoked()) {
            // Reuse detection: revoke entire token family
            refreshTokenRepository.revokeFamily(existing.getFamilyId(), Instant.now());
            throw new UnauthorizedException("Refresh token has already been revoked. Please sign in again.");
        }
        if (existing.isExpired()) {
            existing.setRevoked(true);
            existing.setRevokedAt(Instant.now());
            refreshTokenRepository.save(existing);
            throw new UnauthorizedException("Refresh token has expired. Please sign in again.");
        }

        User user = userRepository.findById(existing.getUserId())
                .orElseThrow(() -> new UnauthorizedException("User account no longer exists"));
        if (!user.isActive()) {
            refreshTokenRepository.revokeAllForUser(user.getId(), Instant.now());
            throw new UnauthorizedException("User account is deactivated");
        }

        String defaultWsId = workspaceMemberRepository.findFirstByUserIdOrderByJoinedAtAsc(user.getId())
                .map(WorkspaceMember::getWorkspaceId)
                .orElse(null);

        AuthDtos.AuthResponse next = issueTokens(user, defaultWsId, existing.getFamilyId(), ipAddress, userAgent);
        existing.setRevoked(true);
        existing.setRevokedAt(Instant.now());
        refreshTokenRepository.findByTokenHash(jwtService.hashToken(next.refreshToken()))
                .ifPresent(rt -> existing.setReplacedByTokenId(rt.getId()));
        refreshTokenRepository.save(existing);

        return next;
    }

    @Transactional
    public void logout(UserPrincipal principal, AuthDtos.LogoutRequest request, String ipAddress, String userAgent) {
        if (request != null && request.refreshToken() != null && !request.refreshToken().isBlank()) {
            String hash = jwtService.hashToken(request.refreshToken().trim());
            refreshTokenRepository.findByTokenHash(hash).ifPresent(rt -> {
                refreshTokenRepository.revokeFamily(rt.getFamilyId(), Instant.now());
            });
        } else if (principal != null) {
            refreshTokenRepository.revokeAllForUser(principal.getId(), Instant.now());
        }
        if (principal != null) {
            auditService.record(null, principal.getId(), "USER_LOGOUT", "USER", principal.getId(),
                    Map.of("email", principal.getEmail()), ipAddress, userAgent);
        }
    }

    @Transactional(readOnly = true)
    public UserDtos.UserProfileResponse getCurrentProfile(UserPrincipal principal) {
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", principal.getId()));
        return UserDtos.UserProfileResponse.from(user);
    }

    private AuthDtos.AuthResponse issueTokens(User user, String defaultWorkspaceId,
                                              String familyId, String ipAddress, String userAgent) {
        UserPrincipal principal = UserPrincipal.from(user);
        String accessToken = jwtService.generateAccessToken(principal);
        String rawRefreshToken = jwtService.generateOpaqueRefreshToken();

        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setUserId(user.getId());
        refreshToken.setTokenHash(jwtService.hashToken(rawRefreshToken));
        refreshToken.setFamilyId(familyId);
        refreshToken.setExpiresAt(jwtService.getRefreshExpiryInstant());
        refreshToken.setUserAgent(SensitiveDataRedactor.truncate(userAgent, 500));
        refreshToken.setIpAddress(SensitiveDataRedactor.truncate(ipAddress, 64));
        refreshTokenRepository.save(refreshToken);

        return new AuthDtos.AuthResponse(
                accessToken,
                rawRefreshToken,
                "Bearer",
                jwtService.getAccessExpirationSeconds(),
                UserDtos.UserProfileResponse.from(user),
                defaultWorkspaceId
        );
    }
}
