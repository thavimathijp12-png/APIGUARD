package com.apiguard.explorer;

import com.apiguard.audit.AuditService;
import com.apiguard.common.JsonUtils;
import com.apiguard.common.OutboundHttpResult;
import com.apiguard.common.PagedResponse;
import com.apiguard.common.ResourceNotFoundException;
import com.apiguard.common.SensitiveDataRedactor;
import com.apiguard.common.SsrfProtectedHttpClient;
import com.apiguard.security.UserPrincipal;
import com.apiguard.workspace.WorkspaceAccessService;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class ExplorerService {

    private static final int MAX_STORED_BODY_CHARS = 32_768;

    private final ExplorerCollectionRepository collectionRepository;
    private final ExplorerHistoryRepository historyRepository;
    private final SsrfProtectedHttpClient httpClient;
    private final WorkspaceAccessService accessService;
    private final AuditService auditService;
    private final JsonUtils jsonUtils;

    public ExplorerService(ExplorerCollectionRepository collectionRepository,
                           ExplorerHistoryRepository historyRepository,
                           SsrfProtectedHttpClient httpClient,
                           WorkspaceAccessService accessService,
                           AuditService auditService,
                           JsonUtils jsonUtils) {
        this.collectionRepository = collectionRepository;
        this.historyRepository = historyRepository;
        this.httpClient = httpClient;
        this.accessService = accessService;
        this.auditService = auditService;
        this.jsonUtils = jsonUtils;
    }

    @Transactional
    public ExplorerDtos.ExecuteResponse execute(String workspaceId,
                                                ExplorerDtos.ExecuteRequest req,
                                                UserPrincipal user) {
        accessService.requireMember(workspaceId, user);

        if (req.collectionId() != null && !req.collectionId().isBlank()) {
            collectionRepository.findByIdAndWorkspaceId(req.collectionId().trim(), workspaceId)
                    .orElseThrow(() -> new ResourceNotFoundException("ExplorerCollection", req.collectionId()));
        }

        String method = req.method().trim().toUpperCase(Locale.ROOT);
        OutboundHttpResult result = httpClient.execute(
                method,
                req.url().trim(),
                req.headers(),
                req.queryParams(),
                req.body(),
                req.timeoutMs()
        );

        Map<String, String> redactedRespHeaders = SensitiveDataRedactor.redactHeaders(result.responseHeaders());
        Map<String, String> redactedReqHeaders = SensitiveDataRedactor.redactHeaders(req.headers());
        String historyId = null;
        Instant executedAt = Instant.now();

        boolean save = req.saveToHistory() == null || req.saveToHistory();
        if (save) {
            ExplorerHistory history = new ExplorerHistory();
            history.setWorkspaceId(workspaceId);
            history.setCollectionId(req.collectionId() != null && !req.collectionId().isBlank()
                    ? req.collectionId().trim() : null);
            history.setUserId(user.getId());
            history.setName(req.name());
            history.setMethod(method);
            history.setUrl(req.url().trim());
            history.setHeadersJson(jsonUtils.toJson(redactedReqHeaders));
            history.setQueryParamsJson(jsonUtils.toJson(req.queryParams()));
            history.setRequestBody(SensitiveDataRedactor.truncate(req.body(), MAX_STORED_BODY_CHARS));
            history.setResponseStatus(result.statusCode() > 0 ? result.statusCode() : null);
            history.setResponseHeadersJson(jsonUtils.toJson(redactedRespHeaders));
            history.setResponseBody(SensitiveDataRedactor.truncate(result.responseBody(), MAX_STORED_BODY_CHARS));
            history.setResponseTimeMs(result.responseTimeMs());
            history.setErrorMessage(SensitiveDataRedactor.truncate(result.errorMessage(), 1000));
            ExplorerHistory saved = historyRepository.save(history);
            historyId = saved.getId();
            executedAt = saved.getExecutedAt();
        }

        auditService.recordSimple(workspaceId, user.getId(), "EXPLORER_REQUEST_EXECUTED", "EXPLORER",
                historyId, Map.of("method", method, "status", result.statusCode()));

        return new ExplorerDtos.ExecuteResponse(
                historyId,
                method,
                req.url().trim(),
                result.finalUrl(),
                result.statusCode(),
                redactedRespHeaders,
                result.responseBody(),
                result.responseTimeMs(),
                result.responseSizeBytes(),
                result.truncated(),
                result.errorMessage(),
                executedAt
        );
    }

    @Transactional(readOnly = true)
    public List<ExplorerDtos.CollectionResponse> listCollections(String workspaceId, UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        return collectionRepository.findByWorkspaceIdOrderByCreatedAtDesc(workspaceId).stream()
                .map(c -> new ExplorerDtos.CollectionResponse(
                        c.getId(), c.getWorkspaceId(), c.getName(), c.getDescription(),
                        c.getCreatedBy(), c.getCreatedAt(), c.getUpdatedAt()))
                .toList();
    }

    @Transactional
    public ExplorerDtos.CollectionResponse createCollection(String workspaceId,
                                                            ExplorerDtos.CreateCollectionRequest req,
                                                            UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        ExplorerCollection c = new ExplorerCollection();
        c.setWorkspaceId(workspaceId);
        c.setName(req.name().trim());
        c.setDescription(req.description());
        c.setCreatedBy(user.getId());
        ExplorerCollection saved = collectionRepository.save(c);
        return new ExplorerDtos.CollectionResponse(
                saved.getId(), saved.getWorkspaceId(), saved.getName(), saved.getDescription(),
                saved.getCreatedBy(), saved.getCreatedAt(), saved.getUpdatedAt()
        );
    }

    @Transactional(readOnly = true)
    public PagedResponse<ExplorerDtos.HistoryResponse> listHistory(String workspaceId, int page, int size, UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        int safeSize = Math.min(Math.max(size, 1), 100);
        return PagedResponse.from(
                historyRepository.findByWorkspaceIdOrderByExecutedAtDesc(workspaceId, PageRequest.of(Math.max(page, 0), safeSize))
                        .map(this::toHistoryResponse)
        );
    }

    private ExplorerDtos.HistoryResponse toHistoryResponse(ExplorerHistory h) {
        return new ExplorerDtos.HistoryResponse(
                h.getId(),
                h.getWorkspaceId(),
                h.getCollectionId(),
                h.getUserId(),
                h.getName(),
                h.getMethod(),
                h.getUrl(),
                SensitiveDataRedactor.redactHeaders(jsonUtils.toStringMap(h.getHeadersJson())),
                jsonUtils.toStringMap(h.getQueryParamsJson()),
                h.getResponseStatus(),
                SensitiveDataRedactor.redactHeaders(jsonUtils.toStringMap(h.getResponseHeadersJson())),
                h.getResponseBody(),
                h.getResponseTimeMs(),
                h.getErrorMessage(),
                h.getExecutedAt()
        );
    }
}
