package com.apiguard.user;

import com.apiguard.common.MessageResponse;
import com.apiguard.notification.NotificationDtos;
import com.apiguard.notification.NotificationService;
import com.apiguard.security.CurrentUser;
import com.apiguard.security.UserPrincipal;
import com.apiguard.workspace.WorkspaceAccessService;
import com.apiguard.workspace.WorkspaceDtos;
import com.apiguard.workspace.WorkspaceService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/settings")
@Tag(name = "Settings", description = "Profile, workspace, and notification preference settings")
public class SettingsController {

    private final UserService userService;
    private final WorkspaceService workspaceService;
    private final WorkspaceAccessService accessService;
    private final NotificationService notificationService;

    public SettingsController(UserService userService,
                              WorkspaceService workspaceService,
                              WorkspaceAccessService accessService,
                              NotificationService notificationService) {
        this.userService = userService;
        this.workspaceService = workspaceService;
        this.accessService = accessService;
        this.notificationService = notificationService;
    }

    @GetMapping("/profile")
    public UserDtos.UserProfileResponse getProfile(@CurrentUser UserPrincipal user) {
        return userService.getProfile(user.getId());
    }

    @PutMapping("/profile")
    public UserDtos.UserProfileResponse updateProfile(
            @Valid @RequestBody UserDtos.UpdateProfileRequest request,
            @CurrentUser UserPrincipal user) {
        return userService.updateProfile(user, request);
    }

    @PutMapping("/password")
    public MessageResponse changePassword(
            @Valid @RequestBody UserDtos.ChangePasswordRequest request,
            @CurrentUser UserPrincipal user) {
        userService.changePassword(user, request);
        return new MessageResponse("Password updated successfully");
    }

    @GetMapping("/workspace")
    public WorkspaceDtos.WorkspaceResponse getWorkspace(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @CurrentUser UserPrincipal user) {
        String wsId = accessService.resolveWorkspaceId(firstNonBlank(headerWs, queryWs), user);
        return workspaceService.getById(wsId, user);
    }

    @PutMapping("/workspace")
    public WorkspaceDtos.WorkspaceResponse updateWorkspace(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @Valid @RequestBody WorkspaceDtos.UpdateWorkspaceRequest request,
            @CurrentUser UserPrincipal user) {
        String wsId = accessService.resolveWorkspaceId(firstNonBlank(headerWs, queryWs), user);
        return workspaceService.update(wsId, request, user);
    }

    @GetMapping("/notifications")
    public NotificationDtos.NotificationPreferencesDto getNotifications(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @CurrentUser UserPrincipal user) {
        String wsId = accessService.resolveWorkspaceId(firstNonBlank(headerWs, queryWs), user);
        return notificationService.getPreferences(wsId, user.getId());
    }

    @PutMapping("/notifications")
    public NotificationDtos.NotificationPreferencesDto updateNotifications(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @Valid @RequestBody NotificationDtos.UpdateNotificationPreferencesRequest request,
            @CurrentUser UserPrincipal user) {
        String wsId = accessService.resolveWorkspaceId(firstNonBlank(headerWs, queryWs), user);
        return notificationService.updatePreferences(wsId, user.getId(), request);
    }

    private String firstNonBlank(String a, String b) {
        return (a != null && !a.isBlank()) ? a : b;
    }
}
