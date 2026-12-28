package com.apiguard.common;

import java.util.Map;

public record OutboundHttpResult(
        int statusCode,
        Map<String, String> responseHeaders,
        String responseBody,
        long responseTimeMs,
        long responseSizeBytes,
        boolean truncated,
        String finalUrl,
        String errorMessage
) {
    public boolean isNetworkError() {
        return statusCode <= 0 && errorMessage != null;
    }
}
