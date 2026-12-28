package com.apiguard.analytics;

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
@RequestMapping("/api/v1/analytics")
@Tag(name = "Performance Analytics", description = "Real latency, P95/P99, throughput, and error rate analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;
    private final WorkspaceAccessService accessService;

    public AnalyticsController(AnalyticsService analyticsService, WorkspaceAccessService accessService) {
        this.analyticsService = analyticsService;
        this.accessService = accessService;
    }

    @GetMapping("/overview")
    public AnalyticsDtos.AnalyticsOverviewResponse overview(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @RequestParam(defaultValue = "24h") String period,
            @CurrentUser UserPrincipal user) {
        return analyticsService.getAnalyticsOverview(resolveWs(headerWs, queryWs, user), period, user);
    }

    @GetMapping("/latency")
    public List<AnalyticsDtos.TimeSeriesPoint> latency(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @RequestParam(defaultValue = "24h") String period,
            @CurrentUser UserPrincipal user) {
        return analyticsService.getLatencyTrends(resolveWs(headerWs, queryWs, user), period, user);
    }

    @GetMapping("/throughput")
    public List<AnalyticsDtos.ThroughputPoint> throughput(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @RequestParam(defaultValue = "24h") String period,
            @CurrentUser UserPrincipal user) {
        return analyticsService.getThroughput(resolveWs(headerWs, queryWs, user), period, user);
    }

    @GetMapping("/errors")
    public AnalyticsDtos.ErrorBreakdownResponse errors(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @RequestParam(defaultValue = "24h") String period,
            @CurrentUser UserPrincipal user) {
        return analyticsService.getErrorBreakdown(resolveWs(headerWs, queryWs, user), period, user);
    }

    private String resolveWs(String headerWs, String queryWs, UserPrincipal user) {
        return accessService.resolveWorkspaceId(headerWs != null && !headerWs.isBlank() ? headerWs : queryWs, user);
    }
}
