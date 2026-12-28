package com.apiguard.incident;

public enum IncidentSeverity {
    Critical,
    High,
    Medium,
    Low;

    public static IncidentSeverity fromString(String value) {
        if (value == null || value.isBlank()) {
            return Medium;
        }
        for (IncidentSeverity s : values()) {
            if (s.name().equalsIgnoreCase(value.trim())) {
                return s;
            }
        }
        throw new IllegalArgumentException("Invalid severity: " + value + ". Allowed: Critical, High, Medium, Low");
    }
}
