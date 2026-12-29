package com.apiguard.user;

import com.apiguard.audit.AuditService;
import com.apiguard.common.BadRequestException;
import com.apiguard.common.ResourceNotFoundException;
import com.apiguard.security.UserPrincipal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private RoleRepository roleRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private AuditService auditService;

    private UserService service;
    private UserPrincipal actor;

    @BeforeEach
    void setUp() {
        service = new UserService(userRepository, roleRepository, passwordEncoder, auditService);
        actor = new UserPrincipal("u-1", "Admin", "admin@apiguardian-demo.internal", "encoded-old", "ADMIN", true);
    }

    @Test
    void getProfileThrowsWhenUserMissing() {
        when(userRepository.findById("missing")).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> service.getProfile("missing"));
    }

    @Test
    void updateProfileTrimsFieldsAndClearsBlankAvatar() {
        User u = new User();
        u.setId("u-1");
        u.setFullName("Old Name");
        u.setAvatarUrl("https://old.example.internal/a.png");
        when(userRepository.findById("u-1")).thenReturn(Optional.of(u));
        when(userRepository.save(u)).thenReturn(u);

        UserDtos.UserProfileResponse res = service.updateProfile(
                actor, new UserDtos.UpdateProfileRequest("  New Name  ", "   ", "  Lead Engineer  ", "  UTC  "));

        assertEquals("New Name", res.fullName());
        assertNull(res.avatarUrl());
        assertEquals("Lead Engineer", res.jobTitle());
        assertEquals("UTC", res.timezone());
        verify(auditService).recordSimple(isNull(), eq("u-1"), eq("PROFILE_UPDATED"), eq("USER"), eq("u-1"), anyMap());
    }

    @Test
    void changePasswordRejectsIncorrectCurrentPassword() {
        User u = new User();
        u.setId("u-1");
        u.setPasswordHash("encoded-old");
        when(userRepository.findById("u-1")).thenReturn(Optional.of(u));
        when(passwordEncoder.matches("wrong", "encoded-old")).thenReturn(false);

        BadRequestException ex = assertThrows(BadRequestException.class,
                () -> service.changePassword(actor, new UserDtos.ChangePasswordRequest("wrong", "newPass123")));
        assertEquals("INVALID_CURRENT_PASSWORD", ex.getCode());
        verify(userRepository, never()).save(any());
    }

    @Test
    void changePasswordEncodesAndSavesNewPassword() {
        User u = new User();
        u.setId("u-1");
        u.setPasswordHash("encoded-old");
        when(userRepository.findById("u-1")).thenReturn(Optional.of(u));
        when(passwordEncoder.matches("oldPass123", "encoded-old")).thenReturn(true);
        when(passwordEncoder.encode("newPass123")).thenReturn("encoded-new");

        service.changePassword(actor, new UserDtos.ChangePasswordRequest("oldPass123", "newPass123"));

        assertEquals("encoded-new", u.getPasswordHash());
        verify(userRepository).save(u);
        verify(auditService).recordSimple(isNull(), eq("u-1"), eq("PASSWORD_CHANGED"), eq("USER"), eq("u-1"), eq(Map.of()));
    }

    @Test
    void updateUserRoleRejectsUnsupportedRole() {
        when(userRepository.findById("u-2")).thenReturn(Optional.of(new User()));

        BadRequestException ex = assertThrows(BadRequestException.class,
                () -> service.updateUserRole("u-2", "SUPER_ROOT", actor));
        assertEquals("INVALID_ROLE", ex.getCode());
    }

    @Test
    void updateUserStatusPreventsSelfDeactivation() {
        BadRequestException ex = assertThrows(BadRequestException.class,
                () -> service.updateUserStatus("u-1", false, actor));
        assertEquals("CANNOT_DEACTIVATE_SELF", ex.getCode());
        verify(userRepository, never()).save(any());
    }
}
