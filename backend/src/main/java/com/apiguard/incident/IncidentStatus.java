package com.apiguard.incident;

public enum IncidentStatus {
    Open,
    Investigating,
    Identified,
    Monitoring,
    Resolved;

    public static IncidentStatus fromString(String value) {
        if (value == null || value.isBlank()) {
            return Open;
        }
        for (IncidentStatus s : values()) {
            if (s.name().equalsIgnoreCase(value.trim())) {
                return s;
            }
        }
        throw new IllegalArgumentException(
                "Invalid status: " + value + ". Allowed: Open, Investigating, Identified, Monitoring, Resolved");
    }
}
