package com.apiguard.common;

import org.junit.jupiter.api.Test;

import java.util.LinkedHashMap;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class SensitiveDataRedactorTest {

    @Test
    void redactsSensitiveHeadersCaseInsensitively() {
        Map<String, String> headers = new LinkedHashMap<>();
        headers.put("Authorization", "Bearer top-secret");
        headers.put("X-Api-Key", "key-123");
        headers.put("Content-Type", "application/json");

        Map<String, String> redacted = SensitiveDataRedactor.redactHeaders(headers);
        assertEquals(SensitiveDataRedactor.REDACTED, redacted.get("Authorization"));
        assertEquals(SensitiveDataRedactor.REDACTED, redacted.get("X-Api-Key"));
        assertEquals("application/json", redacted.get("Content-Type"));
    }

    @Test
    void truncatesLongStringsSafely() {
        String longText = "a".repeat(200);
        String truncated = SensitiveDataRedactor.truncate(longText, 50);
        assertTrue(truncated.endsWith("...[truncated]"));
        assertEquals(50, truncated.length());
    }

    @Test
    void truncateHandlesBoundaryLengthsAndNull() {
        assertEquals(null, SensitiveDataRedactor.truncate(null, 50));
        assertEquals("", SensitiveDataRedactor.truncate("hello", 0));
        assertEquals("hello", SensitiveDataRedactor.truncate("hello", 5));
        assertEquals("hello", SensitiveDataRedactor.truncate("hello", 10));
        assertEquals("abcdefghij", SensitiveDataRedactor.truncate("abcdefghijklmnop", 10));
        assertEquals(500, SensitiveDataRedactor.truncate("x".repeat(600), 500).length());
    }
}
