package com.apiguard.common;

import com.apiguard.config.AppProperties;
import org.springframework.stereotype.Component;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.Inet4Address;
import java.net.Inet6Address;
import java.net.InetAddress;
import java.net.URI;
import java.net.URISyntaxException;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.HttpTimeoutException;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Outbound HTTP client enforcing strict protections against unsafe targets:
 * - Allows only http and https schemes (no userinfo allowed).
 * - Blocks localhost, .local, .internal, loopback, private RFC 1918, link-local / cloud metadata,
 *   carrier-grade NAT, multicast, unspecified, and IPv4-mapped private IPv6 addresses.
 * - Disables automatic redirects and manually re-validates every redirect target and DNS resolution.
 * - Enforces strict connect/request timeouts and bounded response body reads.
 */
@Component
public class SsrfProtectedHttpClient {

    private static final Set<String> ALLOWED_METHODS = Set.of("GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS");
    private static final Set<Integer> REDIRECT_STATUSES = Set.of(301, 302, 303, 307, 308);
    private static final Set<String> RESTRICTED_HEADERS = Set.of(
            "host", "content-length", "connection", "expect", "upgrade", "transfer-encoding"
    );

    private final AppProperties properties;
    private final HttpClient httpClient;

    public SsrfProtectedHttpClient(AppProperties properties) {
        this.properties = properties;
        this.httpClient = HttpClient.newBuilder()
                .followRedirects(HttpClient.Redirect.NEVER)
                .connectTimeout(Duration.ofMillis(properties.getOutbound().getDefaultTimeoutMs()))
                .version(HttpClient.Version.HTTP_1_1)
                .build();
    }

    public OutboundHttpResult execute(
            String method,
            String rawUrl,
            Map<String, String> headers,
            Map<String, String> queryParams,
            String requestBody,
            Integer requestedTimeoutMs
    ) {
        String normalizedMethod = normalizeMethod(method);
        int timeoutMs = clampTimeout(requestedTimeoutMs);
        int maxBytes = properties.getOutbound().getMaxResponseBytes();
        int maxRedirects = properties.getOutbound().getMaxRedirects();

        URI currentUri = buildAndValidateUri(rawUrl, queryParams);
        String currentMethod = normalizedMethod;
        String currentBody = requestBody;

        long startNanos = System.nanoTime();

        try {
            for (int hop = 0; hop <= maxRedirects; hop++) {
                validateTargetUri(currentUri);

                HttpRequest.Builder reqBuilder = HttpRequest.newBuilder()
                        .uri(currentUri)
                        .timeout(Duration.ofMillis(timeoutMs));

                if (headers != null) {
                    for (Map.Entry<String, String> entry : headers.entrySet()) {
                        String key = entry.getKey();
                        String value = entry.getValue();
                        if (key == null || value == null || key.isBlank()) {
                            continue;
                        }
                        if (key.contains("\r") || key.contains("\n") || value.contains("\r") || value.contains("\n")) {
                            throw new BadRequestException("INVALID_HEADER", "Header values must not contain newline characters");
                        }
                        if (RESTRICTED_HEADERS.contains(key.trim().toLowerCase(Locale.ROOT))) {
                            continue;
                        }
                        reqBuilder.header(key.trim(), value);
                    }
                }

                HttpRequest.BodyPublisher bodyPublisher = supportsBody(currentMethod) && currentBody != null && !currentBody.isEmpty()
                        ? HttpRequest.BodyPublishers.ofString(currentBody, StandardCharsets.UTF_8)
                        : HttpRequest.BodyPublishers.noBody();

                reqBuilder.method(currentMethod, bodyPublisher);

                HttpResponse<InputStream> response = httpClient.send(
                        reqBuilder.build(),
                        HttpResponse.BodyHandlers.ofInputStream()
                );

                int status = response.statusCode();
                if (REDIRECT_STATUSES.contains(status)) {
                    drainQuietly(response.body());
                    if (hop == maxRedirects) {
                        long elapsedMs = elapsedMillis(startNanos);
                        return new OutboundHttpResult(status, flattenHeaders(response.headers().map()),
                                "", elapsedMs, 0, false, currentUri.toString(),
                                "Exceeded maximum allowed redirects (" + maxRedirects + ")");
                    }
                    String location = response.headers().firstValue("Location").orElse(null);
                    if (location == null || location.isBlank()) {
                        long elapsedMs = elapsedMillis(startNanos);
                        return new OutboundHttpResult(status, flattenHeaders(response.headers().map()),
                                "", elapsedMs, 0, false, currentUri.toString(),
                                "Redirect response missing Location header");
                    }
                    URI nextUri = currentUri.resolve(location.trim());
                    validateTargetUri(nextUri);
                    currentUri = nextUri;
                    if (status == 303 || ((status == 301 || status == 302) && "POST".equals(currentMethod))) {
                        currentMethod = "GET";
                        currentBody = null;
                    }
                    continue;
                }

                BoundedReadResult readResult = readBounded(response.body(), maxBytes);
                long elapsedMs = elapsedMillis(startNanos);
                Map<String, String> flatHeaders = flattenHeaders(response.headers().map());
                String bodyStr = new String(readResult.bytes(), StandardCharsets.UTF_8);

                return new OutboundHttpResult(
                        status,
                        flatHeaders,
                        bodyStr,
                        elapsedMs,
                        readResult.bytes().length,
                        readResult.truncated(),
                        currentUri.toString(),
                        null
                );
            }
            throw new BadRequestException("TOO_MANY_REDIRECTS", "Exceeded maximum allowed redirects");
        } catch (HttpTimeoutException e) {
            return new OutboundHttpResult(0, Map.of(), "", elapsedMillis(startNanos), 0, false,
                    currentUri.toString(), "Request timed out after " + timeoutMs + " ms");
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return new OutboundHttpResult(0, Map.of(), "", elapsedMillis(startNanos), 0, false,
                    currentUri.toString(), "Request was interrupted");
        } catch (IOException e) {
            return new OutboundHttpResult(0, Map.of(), "", elapsedMillis(startNanos), 0, false,
                    currentUri.toString(), "Network error communicating with target host: " + e.getMessage());
        }
    }

    public URI validateTargetUri(URI uri) {
        if (uri == null || uri.getScheme() == null) {
            throw new BadRequestException("INVALID_URL", "URL must include http:// or https:// scheme");
        }
        String scheme = uri.getScheme().toLowerCase(Locale.ROOT);
        if (!"http".equals(scheme) && !"https".equals(scheme)) {
            throw new BadRequestException("BLOCKED_SCHEME", "Only http and https URLs are permitted");
        }
        if (uri.getRawUserInfo() != null && !uri.getRawUserInfo().isEmpty()) {
            throw new BadRequestException("INVALID_URL", "Embedded credentials in URLs are not permitted");
        }
        String host = uri.getHost();
        if (host == null || host.isBlank()) {
            throw new BadRequestException("INVALID_URL", "URL must contain a valid hostname");
        }
        String normalizedHost = host.toLowerCase(Locale.ROOT);
        if (normalizedHost.equals("localhost")
                || normalizedHost.endsWith(".localhost")
                || normalizedHost.endsWith(".local")
                || normalizedHost.endsWith(".internal")
                || normalizedHost.equals("metadata.google.internal")) {
            throw new BadRequestException("BLOCKED_DESTINATION", "Requests to internal or loopback hosts are blocked");
        }

        try {
            InetAddress[] resolved = resolveHost(normalizedHost);
            if (resolved.length == 0) {
                throw new BadRequestException("DNS_RESOLUTION_FAILED", "Could not resolve target hostname");
            }
            for (InetAddress address : resolved) {
                if (isBlockedAddress(address)) {
                    throw new BadRequestException("BLOCKED_DESTINATION",
                            "Target host resolves to a restricted network address");
                }
            }
        } catch (BadRequestException e) {
            throw e;
        } catch (IOException e) {
            throw new BadRequestException("DNS_RESOLUTION_FAILED", "Could not resolve target hostname");
        }

        return uri;
    }

    protected InetAddress[] resolveHost(String host) throws IOException {
        return InetAddress.getAllByName(host);
    }

    static boolean isBlockedAddress(InetAddress address) {
        if (address.isAnyLocalAddress()
                || address.isLoopbackAddress()
                || address.isLinkLocalAddress()
                || address.isSiteLocalAddress()
                || address.isMulticastAddress()) {
            return true;
        }

        byte[] raw = address.getAddress();
        if (address instanceof Inet4Address || raw.length == 4) {
            return isBlockedIpv4(raw);
        }

        if (address instanceof Inet6Address) {
            // Check IPv4-mapped IPv6 addresses (::ffff:a.b.c.d)
            boolean isIpv4Mapped = true;
            for (int i = 0; i < 10; i++) {
                if (raw[i] != 0) {
                    isIpv4Mapped = false;
                    break;
                }
            }
            if (isIpv4Mapped && raw[10] == (byte) 0xff && raw[11] == (byte) 0xff) {
                return isBlockedIpv4(Arrays.copyOfRange(raw, 12, 16));
            }
            // Unique Local Address fc00::/7
            int firstByte = raw[0] & 0xFF;
            if ((firstByte & 0xFE) == 0xFC) {
                return true;
            }
            // Link-local fe80::/10
            int secondByte = raw[1] & 0xFF;
            if (firstByte == 0xFE && (secondByte & 0xC0) == 0x80) {
                return true;
            }
        }
        return false;
    }

    private static boolean isBlockedIpv4(byte[] bytes) {
        int b0 = bytes[0] & 0xFF;
        int b1 = bytes[1] & 0xFF;
        // 0.0.0.0/8 (unspecified/current network)
        if (b0 == 0) return true;
        // 10.0.0.0/8 (private)
        if (b0 == 10) return true;
        // 100.64.0.0/10 (carrier-grade NAT)
        if (b0 == 100 && b1 >= 64 && b1 <= 127) return true;
        // 127.0.0.0/8 (loopback)
        if (b0 == 127) return true;
        // 169.254.0.0/16 (link-local & cloud metadata 169.254.169.254)
        if (b0 == 169 && b1 == 254) return true;
        // 172.16.0.0/12 (private)
        if (b0 == 172 && b1 >= 16 && b1 <= 31) return true;
        // 192.0.0.0/24 (IETF protocol assignments)
        if (b0 == 192 && b1 == 0 && (bytes[2] & 0xFF) == 0) return true;
        // 192.168.0.0/16 (private)
        if (b0 == 192 && b1 == 168) return true;
        // 198.18.0.0/15 (benchmarking)
        if (b0 == 198 && (b1 == 18 || b1 == 19)) return true;
        // 224.0.0.0/4 multicast & 240.0.0.0/4 reserved
        if (b0 >= 224) return true;
        return false;
    }

    private URI buildAndValidateUri(String rawUrl, Map<String, String> queryParams) {
        if (rawUrl == null || rawUrl.isBlank()) {
            throw new BadRequestException("INVALID_URL", "Target URL is required");
        }
        String urlStr = rawUrl.trim();
        if (queryParams != null && !queryParams.isEmpty()) {
            String qs = queryParams.entrySet().stream()
                    .filter(e -> e.getKey() != null && !e.getKey().isBlank())
                    .map(e -> URLEncoder.encode(e.getKey(), StandardCharsets.UTF_8)
                            + "="
                            + URLEncoder.encode(e.getValue() == null ? "" : e.getValue(), StandardCharsets.UTF_8))
                    .collect(Collectors.joining("&"));
            if (!qs.isEmpty()) {
                urlStr = urlStr + (urlStr.contains("?") ? "&" : "?") + qs;
            }
        }
        try {
            URI uri = new URI(urlStr);
            return validateTargetUri(uri);
        } catch (URISyntaxException e) {
            throw new BadRequestException("INVALID_URL", "Malformed target URL syntax");
        }
    }

    private String normalizeMethod(String method) {
        if (method == null || method.isBlank()) {
            return "GET";
        }
        String upper = method.trim().toUpperCase(Locale.ROOT);
        if (!ALLOWED_METHODS.contains(upper)) {
            throw new BadRequestException("INVALID_METHOD", "Unsupported HTTP method: " + upper);
        }
        return upper;
    }

    private boolean supportsBody(String method) {
        return "POST".equals(method) || "PUT".equals(method) || "PATCH".equals(method) || "DELETE".equals(method);
    }

    private int clampTimeout(Integer requested) {
        int def = properties.getOutbound().getDefaultTimeoutMs();
        int max = properties.getOutbound().getMaxTimeoutMs();
        if (requested == null || requested <= 0) {
            return Math.min(def, max);
        }
        return Math.max(1000, Math.min(requested, max));
    }

    private BoundedReadResult readBounded(InputStream inputStream, int maxBytes) throws IOException {
        try (InputStream in = inputStream; ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            byte[] buffer = new byte[8192];
            int total = 0;
            boolean truncated = false;
            int read;
            while ((read = in.read(buffer)) != -1) {
                if (total + read > maxBytes) {
                    int allowed = maxBytes - total;
                    if (allowed > 0) {
                        out.write(buffer, 0, allowed);
                    }
                    truncated = true;
                    break;
                }
                out.write(buffer, 0, read);
                total += read;
            }
            return new BoundedReadResult(out.toByteArray(), truncated);
        }
    }

    private void drainQuietly(InputStream in) {
        if (in == null) return;
        try {
            in.close();
        } catch (IOException ignored) {
        }
    }

    private Map<String, String> flattenHeaders(Map<String, java.util.List<String>> rawHeaders) {
        Map<String, String> flat = new LinkedHashMap<>();
        for (Map.Entry<String, java.util.List<String>> entry : rawHeaders.entrySet()) {
            if (entry.getKey() == null || entry.getKey().startsWith(":")) {
                continue;
            }
            flat.put(entry.getKey(), String.join(", ", entry.getValue()));
        }
        return flat;
    }

    private long elapsedMillis(long startNanos) {
        return Math.max(0L, (System.nanoTime() - startNanos) / 1_000_000L);
    }

    private record BoundedReadResult(byte[] bytes, boolean truncated) {}
}
