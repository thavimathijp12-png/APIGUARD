package com.apiguard.user;

import com.apiguard.audit.AuditService;
import com.apiguard.common.BadRequestException;
import com.apiguard.common.ResourceNotFoundException;
import com.apiguard.security.RoleName;
import com.apiguard.security.UserPrincipal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private RoleRepository roleRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private AuditService auditService;

    @InjectMocks private UserService userService;

    private UserPrincipal admin;
    private User user;

    @BeforeEach
    void setUp() {
        admin = new UserPrincipal("u-1", "Admin", "admin@apiguard.io", "hash", RoleName.ADMIN.name(), true);
        Role role = new Role();
        role.setName("ADMIN");
        user = new User();
        user.setId("u-1");
        user.setEmail("admin@apiguard.io");
        user.setFullName("Admin User");
        user.setPasswordHash("encoded-old");
        user.setRole(role);
        user.setActive(true);
    }

    @Test
    void updateProfile_trimsNameAndClearsBlankAvatar() {
        when(userRepository.findById("u-1")).thenReturn(Optional.of(user));
        when(userRepository.save(user)).thenReturn(user);

        var res = userService.updateProfile(admin, new UserDtos.UpdateProfileRequest("  New Name  ", "   ", " Lead ", "UTC"));

        assertEquals("New Name", res.fullName());
        assertNull(res.avatarUrl());
        assertEquals("Lead", res.jobTitle());
        assertEquals("UTC", res.timezone());
    }

    @Test
    void changePassword_wrongCurrentPassword_throwsBadRequest() {
        when(userRepository.findById("u-1")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong", "encoded-old")).thenReturn(false);

        assertThrows(BadRequestException.class, () ->
                userService.changePassword(admin, new UserDtos.ChangePasswordRequest("wrong", "NewStrong@123")));
        verify(userRepository, never()).save(any());
    }

    @Test
    void updateUserStatus_selfDeactivation_throwsBadRequest() {
        assertThrows(BadRequestException.class, () -> userService.updateUserStatus("u-1", false, admin));
        verify(userRepository, never()).save(any());
    }

    @Test
    void updateUserRole_unsupportedRole_throwsBadRequest() {
        when(userRepository.findById("u-1")).thenReturn(Optional.of(user));
        assertThrows(BadRequestException.class, () -> userService.updateUserRole("u-1", "SUPER_DUPER", admin));
    }

    @Test
    void getProfile_missingUser_throwsNotFound() {
        when(userRepository.findById("missing")).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> userService.getProfile("missing"));
    }
}
