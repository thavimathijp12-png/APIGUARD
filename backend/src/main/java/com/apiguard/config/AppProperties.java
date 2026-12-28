package com.apiguard.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@ConfigurationProperties(prefix = "apiguard")
public class AppProperties {

    private Jwt jwt = new Jwt();
    private Cors cors = new Cors();
    private Outbound outbound = new Outbound();
    private Monitoring monitoring = new Monitoring();
    private RateLimit rateLimit = new RateLimit();

    public Jwt getJwt() { return jwt; }
    public void setJwt(Jwt jwt) { this.jwt = jwt; }
    public Cors getCors() { return cors; }
    public void setCors(Cors cors) { this.cors = cors; }
    public Outbound getOutbound() { return outbound; }
    public void setOutbound(Outbound outbound) { this.outbound = outbound; }
    public Monitoring getMonitoring() { return monitoring; }
    public void setMonitoring(Monitoring monitoring) { this.monitoring = monitoring; }
    public RateLimit getRateLimit() { return rateLimit; }
    public void setRateLimit(RateLimit rateLimit) { this.rateLimit = rateLimit; }

    public static class Jwt {
        private String secret = "";
        private long accessExpirationMs = 900_000L;
        private long refreshExpirationMs = 604_800_000L;
        private String issuer = "apiguard-platform";

        public String getSecret() { return secret; }
        public void setSecret(String secret) { this.secret = secret; }
        public long getAccessExpirationMs() { return accessExpirationMs; }
        public void setAccessExpirationMs(long accessExpirationMs) { this.accessExpirationMs = accessExpirationMs; }
        public long getRefreshExpirationMs() { return refreshExpirationMs; }
        public void setRefreshExpirationMs(long refreshExpirationMs) { this.refreshExpirationMs = refreshExpirationMs; }
        public String getIssuer() { return issuer; }
        public void setIssuer(String issuer) { this.issuer = issuer; }
    }

    public static class Cors {
        private String allowedOrigins = "http://localhost:5173";

        public String getAllowedOrigins() { return allowedOrigins; }
        public void setAllowedOrigins(String allowedOrigins) { this.allowedOrigins = allowedOrigins; }

        public List<String> getAllowedOriginList() {
            if (allowedOrigins == null || allowedOrigins.isBlank()) {
                return List.of("http://localhost:5173");
            }
            List<String> list = new ArrayList<>();
            Arrays.stream(allowedOrigins.split(","))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty() && !"*".equals(s))
                    .forEach(list::add);
            return list.isEmpty() ? List.of("http://localhost:5173") : list;
        }
    }

    public static class Outbound {
        private int defaultTimeoutMs = 10_000;
        private int maxTimeoutMs = 15_000;
        private int maxResponseBytes = 2_097_152;
        private int maxRedirects = 3;

        public int getDefaultTimeoutMs() { return defaultTimeoutMs; }
        public void setDefaultTimeoutMs(int defaultTimeoutMs) { this.defaultTimeoutMs = defaultTimeoutMs; }
        public int getMaxTimeoutMs() { return maxTimeoutMs; }
        public void setMaxTimeoutMs(int maxTimeoutMs) { this.maxTimeoutMs = maxTimeoutMs; }
        public int getMaxResponseBytes() { return maxResponseBytes; }
        public void setMaxResponseBytes(int maxResponseBytes) { this.maxResponseBytes = maxResponseBytes; }
        public int getMaxRedirects() { return maxRedirects; }
        public void setMaxRedirects(int maxRedirects) { this.maxRedirects = maxRedirects; }
    }

    public static class Monitoring {
        private boolean enabled = true;
        private int poolSize = 4;
        private long dispatchIntervalMs = 15_000L;
        private int defaultFailureThreshold = 3;

        public boolean isEnabled() { return enabled; }
        public void setEnabled(boolean enabled) { this.enabled = enabled; }
        public int getPoolSize() { return poolSize; }
        public void setPoolSize(int poolSize) { this.poolSize = poolSize; }
        public long getDispatchIntervalMs() { return dispatchIntervalMs; }
        public void setDispatchIntervalMs(long dispatchIntervalMs) { this.dispatchIntervalMs = dispatchIntervalMs; }
        public int getDefaultFailureThreshold() { return defaultFailureThreshold; }
        public void setDefaultFailureThreshold(int defaultFailureThreshold) { this.defaultFailureThreshold = defaultFailureThreshold; }
    }

    public static class RateLimit {
        private int authPerMinute = 30;
        private int explorerPerMinute = 60;
        private int reportsPerMinute = 20;

        public int getAuthPerMinute() { return authPerMinute; }
        public void setAuthPerMinute(int authPerMinute) { this.authPerMinute = authPerMinute; }
        public int getExplorerPerMinute() { return explorerPerMinute; }
        public void setExplorerPerMinute(int explorerPerMinute) { this.explorerPerMinute = explorerPerMinute; }
        public int getReportsPerMinute() { return reportsPerMinute; }
        public void setReportsPerMinute(int reportsPerMinute) { this.reportsPerMinute = reportsPerMinute; }
    }
}
