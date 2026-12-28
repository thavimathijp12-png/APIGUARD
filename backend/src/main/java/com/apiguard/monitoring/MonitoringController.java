package com.apiguard.monitoring;

import com.apiguard.common.PagedResponse;
import com.apiguard.security.CurrentUser;
import com.apiguard.security.UserPrincipal;
import com.apiguard.workspace.WorkspaceAccessService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/monitoring")
@Tag(name = "Monitoring", description = "Scheduled health checks, history, uptime, pause/resume controls")
public class MonitoringController {

    private final MonitoringService monitoringService;
    private final WorkspaceAccessService accessService;

    public MonitoringController(MonitoringService monitoringService, WorkspaceAccessService accessService) {
        this.monitoringService = monitoringService;
        this.accessService = accessService;
    }

    @GetMapping("/apis")
    public List<MonitoringDtos.MonitoringConfigResponse> listApis(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @CurrentUser UserPrincipal user) {
        return monitoringService.listMonitoredApis(resolveWs(headerWs, queryWs, user), user);
    }

    @PostMapping("/configs")
    public ResponseEntity<MonitoringDtos.MonitoringConfigResponse> saveConfig(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @Valid @RequestBody MonitoringDtos.UpsertMonitoringConfigRequest req,
            @CurrentUser UserPrincipal user) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(monitoringService.upsertConfig(resolveWs(headerWs, queryWs, user), req, user));
    }

    @GetMapping("/history")
    public PagedResponse<MonitoringDtos.MonitoringResultResponse> history(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @RequestParam(required = false) String apiEndpointId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "30") int size,
            @CurrentUser UserPrincipal user) {
        return monitoringService.history(resolveWs(headerWs, queryWs, user), apiEndpointId, page, size, user);
    }

    @GetMapping("/schedules")
    public List<MonitoringDtos.MonitoringScheduleResponse> schedules(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @CurrentUser UserPrincipal user) {
        return monitoringService.listSchedules(resolveWs(headerWs, queryWs, user), user);
    }

    @PostMapping("/apis/{id}/pause")
    public MonitoringDtos.MonitoringConfigResponse pause(
            @PathVariable String id,
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @CurrentUser UserPrincipal user) {
        return monitoringService.pause(resolveWs(headerWs, queryWs, user), id, user);
    }

    @PostMapping("/apis/{id}/resume")
    public MonitoringDtos.MonitoringConfigResponse resume(
            @PathVariable String id,
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @CurrentUser UserPrincipal user) {
        return monitoringService.resume(resolveWs(headerWs, queryWs, user), id, user);
    }

    private String resolveWs(String headerWs, String queryWs, UserPrincipal user) {
        return accessService.resolveWorkspaceId(headerWs != null && !headerWs.isBlank() ? headerWs : queryWs, user);
    }
}
