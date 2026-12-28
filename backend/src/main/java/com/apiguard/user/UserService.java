package com.apiguard.user;

import com.apiguard.audit.AuditService;
import com.apiguard.common.BadRequestException;
import com.apiguard.common.PagedResponse;
import com.apiguard.common.ResourceNotFoundException;
import com.apiguard.security.RoleName;
import com.apiguard.security.UserPrincipal;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditService auditService;

    public UserService(UserRepository userRepository,
                       RoleRepository roleRepository,
                       PasswordEncoder passwordEncoder,
                       AuditService auditService) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public UserDtos.UserProfileResponse getProfile(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));
        return UserDtos.UserProfileResponse.from(user);
    }

    @Transactional
    public UserDtos.UserProfileResponse updateProfile(UserPrincipal principal, UserDtos.UpdateProfileRequest request) {
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", principal.getId()));
        user.setFullName(request.fullName().trim());
        if (request.avatarUrl() != null) {
            user.setAvatarUrl(request.avatarUrl().isBlank() ? null : request.avatarUrl().trim());
        }
        if (request.jobTitle() != null) {
            user.setJobTitle(request.jobTitle().trim());
        }
        if (request.timezone() != null && !request.timezone().isBlank()) {
            user.setTimezone(request.timezone().trim());
        }
        User saved = userRepository.save(user);
        auditService.recordSimple(null, saved.getId(), "PROFILE_UPDATED", "USER", saved.getId(),
                Map.of("fullName", saved.getFullName()));
        return UserDtos.UserProfileResponse.from(saved);
    }

    @Transactional
    public void changePassword(UserPrincipal principal, UserDtos.ChangePasswordRequest request) {
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", principal.getId()));
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new BadRequestException("INVALID_CURRENT_PASSWORD", "Current password is incorrect");
        }
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
        auditService.recordSimple(null, user.getId(), "PASSWORD_CHANGED", "USER", user.getId(), Map.of());
    }

    @Transactional(readOnly = true)
    public PagedResponse<UserDtos.UserProfileResponse> listAllUsers(String search, Pageable pageable) {
        Page<User> page = (search != null && !search.isBlank())
                ? userRepository.findByFullNameContainingIgnoreCaseOrEmailContainingIgnoreCase(search.trim(), search.trim(), pageable)
                : userRepository.findAll(pageable);
        return PagedResponse.from(page.map(UserDtos.UserProfileResponse::from));
    }

    @Transactional
    public UserDtos.UserProfileResponse updateUserRole(String targetUserId, String roleInput, UserPrincipal actor) {
        User target = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User", targetUserId));
        RoleName roleName;
        try {
            roleName = RoleName.fromString(roleInput);
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("INVALID_ROLE", "Unsupported role: " + roleInput);
        }
        Role role = roleRepository.findByNameIgnoreCase(roleName.name())
                .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + roleName.name()));
        String oldRole = target.getRole().getName();
        target.setRole(role);
        User saved = userRepository.save(target);
        auditService.recordSimple(null, actor.getId(), "USER_ROLE_CHANGED", "USER", targetUserId,
                Map.of("oldRole", oldRole, "newRole", role.getName()));
        return UserDtos.UserProfileResponse.from(saved);
    }

    @Transactional
    public UserDtos.UserProfileResponse updateUserStatus(String targetUserId, boolean active, UserPrincipal actor) {
        if (targetUserId.equals(actor.getId()) && !active) {
            throw new BadRequestException("CANNOT_DEACTIVATE_SELF", "Administrators cannot deactivate their own account");
        }
        User target = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User", targetUserId));
        target.setActive(active);
        User saved = userRepository.save(target);
        auditService.recordSimple(null, actor.getId(), active ? "USER_ACTIVATED" : "USER_DEACTIVATED",
                "USER", targetUserId, Map.of("active", active));
        return UserDtos.UserProfileResponse.from(saved);
    }
}
