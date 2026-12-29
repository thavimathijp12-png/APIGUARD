package com.apiguard.common;

import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

public final class SensitiveDataRedactor {

    public static final String REDACTED = "[REDACTED]";

    private static final Set<String> SENSITIVE_HEADERS = Set.of(
            "authorization",
            "proxy-authorization",
            "cookie",
            "set-cookie",
            "x-api-key",
            "api-key",
            "apikey",
            "x-auth-token",
            "x-access-token",
            "x-refresh-token",
            "x-secret",
            "x-client-secret",
            "client-secret",
            "x-csrf-token"
    );

    private static final Set<String> SENSITIVE_KEYS = Set.of(
            "password",
            "passwordhash",
            "token",
            "accesstoken",
            "refreshtoken",
            "secret",
            "apikey",
            "clientsecret",
            "authorization"
    );

    private SensitiveDataRedactor() {
    }

    public static Map<String, String> redactHeaders(Map<String, String> headers) {
        if (headers == null || headers.isEmpty()) {
            return Collections.emptyMap();
        }
        Map<String, String> result = new LinkedHashMap<>();
        for (Map.Entry<String, String> entry : headers.entrySet()) {
            String key = entry.getKey();
            if (key == null) {
                continue;
            }
            if (isSensitiveHeader(key)) {
                result.put(key, REDACTED);
            } else {
                result.put(key, entry.getValue());
            }
        }
        return result;
    }

    public static boolean isSensitiveHeader(String name) {
        if (name == null) {
            return false;
        }
        String normalized = name.trim().toLowerCase(Locale.ROOT).replace('_', '-');
        return SENSITIVE_HEADERS.contains(normalized)
                || normalized.contains("secret")
                || normalized.contains("password")
                || normalized.contains("api-key")
                || normalized.contains("apikey");
    }

    public static Map<String, Object> redactMap(Map<String, Object> data) {
        if (data == null || data.isEmpty()) {
            return Collections.emptyMap();
        }
        Map<String, Object> result = new LinkedHashMap<>();
        for (Map.Entry<String, Object> entry : data.entrySet()) {
            String key = entry.getKey();
            String normalized = key == null ? "" : key.replace("_", "").replace("-", "").toLowerCase(Locale.ROOT);
            if (SENSITIVE_KEYS.contains(normalized)) {
                result.put(key, REDACTED);
            } else {
                result.put(key, entry.getValue());
            }
        }
        return result;
    }

    private static final String TRUNCATED_SUFFIX = "...[truncated]";

    public static String truncate(String text, int maxLength) {
        if (text == null) {
            return null;
        }
        if (maxLength <= 0) {
            return "";
        }
        if (text.length() <= maxLength) {
            return text;
        }
        if (maxLength <= TRUNCATED_SUFFIX.length()) {
            return text.substring(0, maxLength);
        }
        return text.substring(0, maxLength - TRUNCATED_SUFFIX.length()) + TRUNCATED_SUFFIX;
    }
}
