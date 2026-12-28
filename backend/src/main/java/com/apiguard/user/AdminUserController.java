package com.apiguard.user;

import com.apiguard.common.PagedResponse;
import com.apiguard.security.CurrentUser;
import com.apiguard.security.UserPrincipal;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/users")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin Users", description = "Platform user administration (ADMIN only)")
public class AdminUserController {

    private final UserService userService;

    public AdminUserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public PagedResponse<UserDtos.UserProfileResponse> list(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        int safeSize = Math.min(Math.max(size, 1), 100);
        return userService.listAllUsers(search, PageRequest.of(Math.max(page, 0), safeSize, Sort.by(Sort.Direction.DESC, "createdAt")));
    }

    @GetMapping("/{userId}")
    public UserDtos.UserProfileResponse get(@PathVariable String userId) {
        return userService.getProfile(userId);
    }

    @PatchMapping("/{userId}/role")
    public UserDtos.UserProfileResponse updateRole(
            @PathVariable String userId,
            @Valid @RequestBody UserDtos.UpdateUserRoleRequest request,
            @CurrentUser UserPrincipal admin) {
        return userService.updateUserRole(userId, request.role(), admin);
    }

    @PatchMapping("/{userId}/status")
    public UserDtos.UserProfileResponse updateStatus(
            @PathVariable String userId,
            @Valid @RequestBody UserDtos.UpdateUserStatusRequest request,
            @CurrentUser UserPrincipal admin) {
        return userService.updateUserStatus(userId, request.active(), admin);
    }
}
