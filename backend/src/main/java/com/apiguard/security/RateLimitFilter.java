package com.apiguard.security;

import com.apiguard.common.ApiErrorResponse;
import com.apiguard.config.AppProperties;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private static final long WINDOW_MS = 60_000L;

    private final AppProperties properties;
    private final ObjectMapper objectMapper;
    private final Map<String, WindowBucket> buckets = new ConcurrentHashMap<>();

    public RateLimitFilter(AppProperties properties, ObjectMapper objectMapper) {
        this.properties = properties;
        this.objectMapper = objectMapper;
    }

    @Override
    protected void doFilterInternal(@NonNull HttpServletRequest request,
                                    @NonNull HttpServletResponse response,
                                    @NonNull FilterChain filterChain) throws ServletException, IOException {
        String path = request.getRequestURI();
        int limit = resolveLimit(path);
        if (limit <= 0) {
            filterChain.doFilter(request, response);
            return;
        }

        String bucketKey = resolveClientIp(request) + "|" + resolveBucketName(path);
        long now = System.currentTimeMillis();
        WindowBucket bucket = buckets.compute(bucketKey, (k, existing) -> {
            if (existing == null || now - existing.windowStartMs >= WINDOW_MS) {
                return new WindowBucket(now);
            }
            return existing;
        });

        int count = bucket.counter.incrementAndGet();
        if (count > limit) {
            long retryAfterSec = Math.max(1L, (WINDOW_MS - (now - bucket.windowStartMs)) / 1000L);
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.setHeader("Retry-After", String.valueOf(retryAfterSec));
            ApiErrorResponse err = ApiErrorResponse.of(
                    HttpStatus.TOO_MANY_REQUESTS.value(),
                    "Too Many Requests",
                    "RATE_LIMIT_EXCEEDED",
                    "Too many requests. Please retry after " + retryAfterSec + " seconds.",
                    path
            );
            objectMapper.writeValue(response.getOutputStream(), err);
            return;
        }

        if (buckets.size() > 10_000) {
            buckets.entrySet().removeIf(e -> now - e.getValue().windowStartMs >= WINDOW_MS * 2);
        }

        filterChain.doFilter(request, response);
    }

    private int resolveLimit(String path) {
        if (path.startsWith("/api/v1/auth/login") || path.startsWith("/api/v1/auth/register") || path.startsWith("/api/v1/auth/refresh")) {
            return properties.getRateLimit().getAuthPerMinute();
        }
        if (path.startsWith("/api/v1/explorer/execute")) {
            return properties.getRateLimit().getExplorerPerMinute();
        }
        if (path.startsWith("/api/v1/reports") && path.contains("export")) {
            return properties.getRateLimit().getReportsPerMinute();
        }
        return -1;
    }

    private String resolveBucketName(String path) {
        if (path.startsWith("/api/v1/auth/")) return "auth";
        if (path.startsWith("/api/v1/explorer/")) return "explorer";
        return "reports";
    }

    private String resolveClientIp(HttpServletRequest request) {
        // Never trust raw client-supplied X-Forwarded-For without trusted proxy configuration.
        // Behind a trusted reverse proxy, configure server.forward-headers-strategy appropriately.
        String remoteAddr = request.getRemoteAddr();
        return (remoteAddr != null && !remoteAddr.isBlank()) ? remoteAddr : "unknown";
    }

    private static final class WindowBucket {
        final long windowStartMs;
        final AtomicInteger counter = new AtomicInteger(0);

        WindowBucket(long windowStartMs) {
            this.windowStartMs = windowStartMs;
        }
    }
}
