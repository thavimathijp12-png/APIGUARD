package com.apiguard.auth;

import com.apiguard.audit.AuditService;
import com.apiguard.common.ConflictException;
import com.apiguard.common.UnauthorizedException;
import com.apiguard.security.JwtService;
import com.apiguard.user.Role;
import com.apiguard.user.RoleRepository;
import com.apiguard.user.User;
import com.apiguard.user.UserRepository;
import com.apiguard.workspace.Workspace;
import com.apiguard.workspace.WorkspaceMemberRepository;
import com.apiguard.workspace.WorkspaceService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private RoleRepository roleRepository;
    @Mock private RefreshTokenRepository refreshTokenRepository;
    @Mock private WorkspaceMemberRepository workspaceMemberRepository;
    @Mock private WorkspaceService workspaceService;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private AuthenticationManager authenticationManager;
    @Mock private JwtService jwtService;
    @Mock private AuditService auditService;

    @InjectMocks
    private AuthService authService;

    @Test
    void rejectsDuplicateEmailRegistration() {
        when(userRepository.existsByEmailIgnoreCase("alice@example.com")).thenReturn(true);
        AuthDtos.RegisterRequest req = new AuthDtos.RegisterRequest("Alice", "alice@example.com", "StrongPass1!", "Dev");
        assertThrows(ConflictException.class, () -> authService.register(req, "127.0.0.1", "JUnit"));
    }

    @Test
    void revokesTokenFamilyWhenRevokedRefreshTokenIsReused() {
        RefreshToken revoked = new RefreshToken();
        revoked.setId("rt-1");
        revoked.setFamilyId("fam-1");
        revoked.setUserId("user-1");
        revoked.setRevoked(true);
        revoked.setExpiresAt(Instant.now().plusSeconds(3600));

        when(jwtService.hashToken("stale-token")).thenReturn("hashed-stale");
        when(refreshTokenRepository.findByTokenHash("hashed-stale")).thenReturn(Optional.of(revoked));

        assertThrows(UnauthorizedException.class,
                () -> authService.refresh(new AuthDtos.RefreshRequest("stale-token"), "127.0.0.1", "JUnit"));
        verify(refreshTokenRepository).revokeFamily(org.mockito.ArgumentMatchers.eq("fam-1"), any(Instant.class));
    }

    @Test
    void assignsAdminRoleToFirstRegisteredUser() {
        Role adminRole = new Role("ADMIN", "Admin");
        Workspace ws = new Workspace();
        ws.setId("ws-1");

        when(userRepository.existsByEmailIgnoreCase("admin@example.com")).thenReturn(false);
        when(userRepository.count()).thenReturn(0L);
        when(roleRepository.findByNameIgnoreCase("ADMIN")).thenReturn(Optional.of(adminRole));
        when(passwordEncoder.encode("StrongPass1!")).thenReturn("bcrypt-hash");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId("user-admin");
            return u;
        });
        when(workspaceService.createDefaultWorkspaceForUser(any(User.class))).thenReturn(ws);
        when(jwtService.generateAccessToken(any())).thenReturn("jwt-access");
        when(jwtService.generateOpaqueRefreshToken()).thenReturn("opaque-refresh");
        when(jwtService.hashToken("opaque-refresh")).thenReturn("hashed-refresh");
        when(jwtService.getAccessExpirationSeconds()).thenReturn(900L);
        when(jwtService.getRefreshExpiryInstant()).thenReturn(Instant.now().plusSeconds(86400));

        AuthDtos.AuthResponse res = authService.register(
                new AuthDtos.RegisterRequest("First Admin", "admin@example.com", "StrongPass1!", "Lead"),
                "127.0.0.1", "JUnit"
        );
        assertEquals("ADMIN", res.user().role());
        assertEquals("ws-1", res.defaultWorkspaceId());
        assertEquals("jwt-access", res.accessToken());
    }
}
