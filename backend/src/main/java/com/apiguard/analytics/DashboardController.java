package com.apiguard.analytics;

import com.apiguard.audit.AuditService;
import com.apiguard.monitoring.MonitoringResult;
import com.apiguard.security.CurrentUser;
import com.apiguard.security.UserPrincipal;
import com.apiguard.workspace.WorkspaceAccessService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
@Tag(name = "Dashboard", description = "Dashboard overview, response trends, monitoring activity, and recent workspace activity")
public class DashboardController {

    private final AnalyticsService analyticsService;
    private final AuditService auditService;
    private final WorkspaceAccessService accessService;

    public DashboardController(AnalyticsService analyticsService,
                               AuditService auditService,
                               WorkspaceAccessService accessService) {
        this.analyticsService = analyticsService;
        this.auditService = auditService;
        this.accessService = accessService;
    }

    @GetMapping("/dashboard/overview")
    public AnalyticsDtos.DashboardOverviewResponse overview(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @RequestParam(defaultValue = "24h") String period,
            @CurrentUser UserPrincipal user) {
        return analyticsService.getDashboardOverview(resolveWs(headerWs, queryWs, user), period, user);
    }

    @GetMapping("/dashboard/response-trends")
    public List<AnalyticsDtos.TimeSeriesPoint> responseTrends(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @RequestParam(defaultValue = "24h") String period,
            @CurrentUser UserPrincipal user) {
        return analyticsService.getLatencyTrends(resolveWs(headerWs, queryWs, user), period, user);
    }

    @GetMapping("/dashboard/monitoring-activity")
    public List<MonitoringResult> monitoringActivity(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @CurrentUser UserPrincipal user) {
        return analyticsService.getRecentMonitoringActivity(resolveWs(headerWs, queryWs, user), user);
    }

    @GetMapping("/activity/recent")
    public List<AuditService.AuditLogResponse> recentActivity(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @CurrentUser UserPrincipal user) {
        return auditService.recentForWorkspace(resolveWs(headerWs, queryWs, user));
    }

    private String resolveWs(String headerWs, String queryWs, UserPrincipal user) {
        return accessService.resolveWorkspaceId(headerWs != null && !headerWs.isBlank() ? headerWs : queryWs, user);
    }
}
