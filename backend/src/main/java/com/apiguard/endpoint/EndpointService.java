package com.apiguard.endpoint;

import com.apiguard.audit.AuditService;
import com.apiguard.common.BadRequestException;
import com.apiguard.common.JsonUtils;
import com.apiguard.common.PagedResponse;
import com.apiguard.common.ResourceNotFoundException;
import com.apiguard.common.SensitiveDataRedactor;
import com.apiguard.project.ProjectRepository;
import com.apiguard.security.RoleName;
import com.apiguard.security.UserPrincipal;
import com.apiguard.workspace.WorkspaceAccessService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.Locale;
import java.util.Map;
import java.util.List;

@Service
public class EndpointService {

    private final ApiEndpointRepository endpointRepository;
    private final ApiEnvironmentRepository environmentRepository;
    private final ProjectRepository projectRepository;
    private final WorkspaceAccessService accessService;
    private final AuditService auditService;
    private final JsonUtils jsonUtils;

    public EndpointService(ApiEndpointRepository endpointRepository,
                           ApiEnvironmentRepository environmentRepository,
                           ProjectRepository projectRepository,
                           WorkspaceAccessService accessService,
                           AuditService auditService,
                           JsonUtils jsonUtils) {
        this.endpointRepository = endpointRepository;
        this.environmentRepository = environmentRepository;
        this.projectRepository = projectRepository;
        this.accessService = accessService;
        this.auditService = auditService;
        this.jsonUtils = jsonUtils;
    }

    @Transactional
    public EndpointDtos.ApiEndpointResponse create(String workspaceId,
                                                   EndpointDtos.CreateApiEndpointRequest req,
                                                   UserPrincipal user) {
        accessService.requireRole(workspaceId, user, RoleName.ADMIN, RoleName.TEAM_LEAD, RoleName.DEVELOPER);
        validateBaseUrlFormat(req.baseUrl());
        validateAssociations(workspaceId, req.projectId(), req.environmentId());

        ApiEndpoint ep = new ApiEndpoint();
        ep.setWorkspaceId(workspaceId);
        ep.setProjectId(blankToNull(req.projectId()));
        ep.setEnvironmentId(blankToNull(req.environmentId()));
        ep.setName(req.name().trim());
        ep.setDescription(req.description());
        ep.setMethod(req.method().trim().toUpperCase(Locale.ROOT));
        ep.setBaseUrl(req.baseUrl().trim());
        ep.setPath(req.path() != null ? req.path().trim() : "");
        ep.setHeadersJson(jsonUtils.toJson(req.headers()));
        ep.setQueryParamsJson(jsonUtils.toJson(req.queryParams()));
        ep.setRequestBodySample(req.requestBodySample());
        ep.setMonitoringEnabled(Boolean.TRUE.equals(req.monitoringEnabled()));
        ep.setTimeoutMs(req.timeoutMs() != null ? req.timeoutMs() : 10_000);
        ep.setExpectedStatus(req.expectedStatus() != null ? req.expectedStatus() : 200);
        ep.setTags(req.tags());
        ep.setCreatedBy(user.getId());

        ApiEndpoint saved = endpointRepository.save(ep);
        auditService.recordSimple(workspaceId, user.getId(), "API_REGISTERED", "API_ENDPOINT", saved.getId(),
                Map.of("name", saved.getName(), "method", saved.getMethod(), "baseUrl", saved.getBaseUrl()));
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public PagedResponse<EndpointDtos.ApiEndpointResponse> list(String workspaceId,
                                                                String search,
                                                                String method,
                                                                String projectId,
                                                                Pageable pageable,
                                                                UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        Page<ApiEndpoint> page;
        if (search != null && !search.isBlank()) {
            page = endpointRepository.findByWorkspaceIdAndNameContainingIgnoreCase(workspaceId, search.trim(), pageable);
        } else if (method != null && !method.isBlank()) {
            page = endpointRepository.findByWorkspaceIdAndMethodIgnoreCase(workspaceId, method.trim(), pageable);
        } else if (projectId != null && !projectId.isBlank()) {
            page = endpointRepository.findByWorkspaceIdAndProjectId(workspaceId, projectId.trim(), pageable);
        } else {
            page = endpointRepository.findByWorkspaceId(workspaceId, pageable);
        }
        return PagedResponse.from(page.map(this::toResponse));
    }

    @Transactional(readOnly = true)
    public EndpointDtos.ApiEndpointResponse get(String workspaceId, String id, UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        ApiEndpoint ep = endpointRepository.findByIdAndWorkspaceId(id, workspaceId)
                .orElseThrow(() -> new ResourceNotFoundException("ApiEndpoint", id));
        return toResponse(ep);
    }

    @Transactional
    public EndpointDtos.ApiEndpointResponse update(String workspaceId, String id,
                                                   EndpointDtos.UpdateApiEndpointRequest req,
                                                   UserPrincipal user) {
        accessService.requireRole(workspaceId, user, RoleName.ADMIN, RoleName.TEAM_LEAD, RoleName.DEVELOPER);
        validateBaseUrlFormat(req.baseUrl());
        validateAssociations(workspaceId, req.projectId(), req.environmentId());

        ApiEndpoint ep = endpointRepository.findByIdAndWorkspaceId(id, workspaceId)
                .orElseThrow(() -> new ResourceNotFoundException("ApiEndpoint", id));
        ep.setName(req.name().trim());
        ep.setDescription(req.description());
        ep.setMethod(req.method().trim().toUpperCase(Locale.ROOT));
        ep.setBaseUrl(req.baseUrl().trim());
        ep.setPath(req.path() != null ? req.path().trim() : "");
        ep.setProjectId(blankToNull(req.projectId()));
        ep.setEnvironmentId(blankToNull(req.environmentId()));
        ep.setHeadersJson(jsonUtils.toJson(req.headers()));
        ep.setQueryParamsJson(jsonUtils.toJson(req.queryParams()));
        ep.setRequestBodySample(req.requestBodySample());
        if (req.monitoringEnabled() != null) {
            ep.setMonitoringEnabled(req.monitoringEnabled());
        }
        if (req.timeoutMs() != null) {
            ep.setTimeoutMs(req.timeoutMs());
        }
        if (req.expectedStatus() != null) {
            ep.setExpectedStatus(req.expectedStatus());
        }
        ep.setTags(req.tags());

        ApiEndpoint saved = endpointRepository.save(ep);
        auditService.recordSimple(workspaceId, user.getId(), "API_UPDATED", "API_ENDPOINT", saved.getId(),
                Map.of("name", saved.getName(), "method", saved.getMethod()));
        return toResponse(saved);
    }

    @Transactional
    public EndpointDtos.ApiEndpointResponse toggleMonitoring(String workspaceId, String id,
                                                             boolean enabled, UserPrincipal user) {
        accessService.requireRole(workspaceId, user, RoleName.ADMIN, RoleName.TEAM_LEAD, RoleName.DEVELOPER);
        ApiEndpoint ep = endpointRepository.findByIdAndWorkspaceId(id, workspaceId)
                .orElseThrow(() -> new ResourceNotFoundException("ApiEndpoint", id));
        ep.setMonitoringEnabled(enabled);
        ApiEndpoint saved = endpointRepository.save(ep);
        auditService.recordSimple(workspaceId, user.getId(), enabled ? "API_MONITORING_ENABLED" : "API_MONITORING_DISABLED",
                "API_ENDPOINT", saved.getId(), Map.of("name", saved.getName(), "monitoringEnabled", enabled));
        return toResponse(saved);
    }

    @Transactional
    public void delete(String workspaceId, String id, UserPrincipal user) {
        accessService.requireRole(workspaceId, user, RoleName.ADMIN, RoleName.TEAM_LEAD, RoleName.DEVELOPER);
        ApiEndpoint ep = endpointRepository.findByIdAndWorkspaceId(id, workspaceId)
                .orElseThrow(() -> new ResourceNotFoundException("ApiEndpoint", id));
        endpointRepository.delete(ep);
        auditService.recordSimple(workspaceId, user.getId(), "API_DELETED", "API_ENDPOINT", id,
                Map.of("name", ep.getName()));
    }

    @Transactional(readOnly = true)
    public List<EndpointDtos.EnvironmentResponse> listEnvironments(String workspaceId, UserPrincipal user) {
        accessService.requireMember(workspaceId, user);
        return environmentRepository.findByWorkspaceIdOrderByNameAsc(workspaceId).stream()
                .map(this::toEnvResponse)
                .toList();
    }

    @Transactional
    public EndpointDtos.EnvironmentResponse createEnvironment(String workspaceId,
                                                              EndpointDtos.CreateEnvironmentRequest req,
                                                              UserPrincipal user) {
        accessService.requireRole(workspaceId, user, RoleName.ADMIN, RoleName.TEAM_LEAD, RoleName.DEVELOPER);
        validateBaseUrlFormat(req.baseUrl());
        if (req.projectId() != null && !req.projectId().isBlank()) {
            projectRepository.findByIdAndWorkspaceId(req.projectId().trim(), workspaceId)
                    .orElseThrow(() -> new ResourceNotFoundException("Project", req.projectId()));
        }
        ApiEnvironment env = new ApiEnvironment();
        env.setWorkspaceId(workspaceId);
        env.setProjectId(blankToNull(req.projectId()));
        env.setName(req.name().trim());
        env.setBaseUrl(req.baseUrl().trim());
        env.setVariablesJson(jsonUtils.toJson(req.variables()));
        env.setDefaultEnv(Boolean.TRUE.equals(req.isDefault()));
        ApiEnvironment saved = environmentRepository.save(env);
        auditService.recordSimple(workspaceId, user.getId(), "ENVIRONMENT_CREATED", "API_ENVIRONMENT",
                saved.getId(), Map.of("name", saved.getName()));
        return toEnvResponse(saved);
    }

    private void validateBaseUrlFormat(String baseUrl) {
        try {
            URI uri = new URI(baseUrl.trim());
            String scheme = uri.getScheme() == null ? "" : uri.getScheme().toLowerCase(Locale.ROOT);
            if ((!"http".equals(scheme) && !"https".equals(scheme)) || uri.getHost() == null) {
                throw new BadRequestException("INVALID_URL", "Base URL must be a valid http:// or https:// URL");
            }
        } catch (URISyntaxException e) {
            throw new BadRequestException("INVALID_URL", "Invalid base URL syntax");
        }
    }

    private void validateAssociations(String workspaceId, String projectId, String environmentId) {
        if (projectId != null && !projectId.isBlank()) {
            projectRepository.findByIdAndWorkspaceId(projectId.trim(), workspaceId)
                    .orElseThrow(() -> new ResourceNotFoundException("Project", projectId));
        }
        if (environmentId != null && !environmentId.isBlank()) {
            environmentRepository.findByIdAndWorkspaceId(environmentId.trim(), workspaceId)
                    .orElseThrow(() -> new ResourceNotFoundException("ApiEnvironment", environmentId));
        }
    }

    private String blankToNull(String val) {
        return (val == null || val.isBlank()) ? null : val.trim();
    }

    private EndpointDtos.ApiEndpointResponse toResponse(ApiEndpoint ep) {
        // Redact sensitive header values in API listing/detail responses
        Map<String, String> headers = SensitiveDataRedactor.redactHeaders(jsonUtils.toStringMap(ep.getHeadersJson()));
        return new EndpointDtos.ApiEndpointResponse(
                ep.getId(),
                ep.getWorkspaceId(),
                ep.getProjectId(),
                ep.getEnvironmentId(),
                ep.getName(),
                ep.getDescription(),
                ep.getMethod(),
                ep.getBaseUrl(),
                ep.getPath(),
                ep.getFullUrl(),
                headers,
                jsonUtils.toStringMap(ep.getQueryParamsJson()),
                ep.getRequestBodySample(),
                ep.isMonitoringEnabled(),
                ep.getTimeoutMs(),
                ep.getExpectedStatus(),
                ep.getTags(),
                ep.getCreatedBy(),
                ep.getCreatedAt(),
                ep.getUpdatedAt()
        );
    }

    private EndpointDtos.EnvironmentResponse toEnvResponse(ApiEnvironment env) {
        return new EndpointDtos.EnvironmentResponse(
                env.getId(),
                env.getWorkspaceId(),
                env.getProjectId(),
                env.getName(),
                env.getBaseUrl(),
                SensitiveDataRedactor.redactHeaders(jsonUtils.toStringMap(env.getVariablesJson())),
                env.isDefaultEnv(),
                env.getCreatedAt()
        );
    }
}
