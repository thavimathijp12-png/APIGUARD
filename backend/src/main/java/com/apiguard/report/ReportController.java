package com.apiguard.report;

import com.apiguard.common.MessageResponse;
import com.apiguard.common.PagedResponse;
import com.apiguard.security.CurrentUser;
import com.apiguard.security.UserPrincipal;
import com.apiguard.workspace.WorkspaceAccessService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/reports")
@Tag(name = "Reports", description = "Report summaries, history, generation, and CSV/PDF exports")
public class ReportController {

    private final ReportService reportService;
    private final WorkspaceAccessService accessService;

    public ReportController(ReportService reportService, WorkspaceAccessService accessService) {
        this.reportService = reportService;
        this.accessService = accessService;
    }

    @GetMapping
    public PagedResponse<ReportDtos.ReportResponse> list(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @CurrentUser UserPrincipal user) {
        return reportService.list(resolveWs(headerWs, queryWs, user), page, size, user);
    }

    @PostMapping
    public ResponseEntity<ReportDtos.ReportResponse> generate(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @Valid @RequestBody ReportDtos.GenerateReportRequest req,
            @CurrentUser UserPrincipal user) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reportService.generate(resolveWs(headerWs, queryWs, user), req, user));
    }

    @DeleteMapping("/{id}")
    public MessageResponse delete(
            @PathVariable String id,
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @CurrentUser UserPrincipal user) {
        reportService.delete(resolveWs(headerWs, queryWs, user), id, user);
        return new MessageResponse("Report deleted successfully");
    }

    @GetMapping("/summary")
    public ReportDtos.ReportSummaryResponse summary(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @RequestParam(defaultValue = "24h") String period,
            @CurrentUser UserPrincipal user) {
        return reportService.getSummary(resolveWs(headerWs, queryWs, user), period, user);
    }

    @GetMapping("/export/csv")
    public ResponseEntity<byte[]> exportCsv(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @RequestParam(defaultValue = "24h") String period,
            @CurrentUser UserPrincipal user) {
        ReportService.ExportPayload payload = reportService.exportCsv(resolveWs(headerWs, queryWs, user), period, user);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + payload.filename() + "\"")
                .contentType(MediaType.parseMediaType(payload.contentType()))
                .body(payload.bytes());
    }

    @GetMapping("/export/pdf")
    public ResponseEntity<byte[]> exportPdf(
            @RequestHeader(value = "X-Workspace-Id", required = false) String headerWs,
            @RequestParam(value = "workspaceId", required = false) String queryWs,
            @RequestParam(defaultValue = "24h") String period,
            @CurrentUser UserPrincipal user) {
        ReportService.ExportPayload payload = reportService.exportPdf(resolveWs(headerWs, queryWs, user), period, user);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + payload.filename() + "\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(payload.bytes());
    }

    private String resolveWs(String headerWs, String queryWs, UserPrincipal user) {
        return accessService.resolveWorkspaceId(headerWs != null && !headerWs.isBlank() ? headerWs : queryWs, user);
    }
}
