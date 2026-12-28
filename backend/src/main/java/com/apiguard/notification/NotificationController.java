package com.apiguard.notification;

import com.apiguard.common.PagedResponse;
import com.apiguard.security.CurrentUser;
import com.apiguard.security.UserPrincipal;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/notifications")
@Tag(name = "Notifications", description = "In-app notification history and read/unread state")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public PagedResponse<NotificationDtos.NotificationResponse> list(
            @RequestParam(defaultValue = "false") boolean unreadOnly,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "25") int size,
            @CurrentUser UserPrincipal user) {
        return notificationService.listForUser(user.getId(), unreadOnly, page, size);
    }

    @GetMapping("/unread-count")
    public Map<String, Long> unreadCount(@CurrentUser UserPrincipal user) {
        return Map.of("unreadCount", notificationService.unreadCount(user.getId()));
    }

    @PostMapping("/{id}/read")
    public NotificationDtos.NotificationResponse markRead(@PathVariable String id, @CurrentUser UserPrincipal user) {
        return notificationService.markRead(user.getId(), id);
    }

    @PostMapping("/read-all")
    public Map<String, Integer> markAllRead(@CurrentUser UserPrincipal user) {
        return Map.of("markedRead", notificationService.markAllRead(user.getId()));
    }
}
