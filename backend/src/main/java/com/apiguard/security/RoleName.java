package com.apiguard.security;

public enum RoleName {
    ADMIN,
    TEAM_LEAD,
    DEVELOPER,
    QA_ENGINEER;

    public static RoleName fromString(String value) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("Role name is required");
        }
        return RoleName.valueOf(value.trim().toUpperCase().replace(' ', '_').replace('-', '_'));
    }
}
