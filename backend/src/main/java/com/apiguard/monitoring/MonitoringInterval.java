package com.apiguard.monitoring;

public enum MonitoringInterval {
    M1("1m", 60),
    M5("5m", 300),
    M10("10m", 600),
    M15("15m", 900),
    M30("30m", 1800),
    H1("1h", 3600);

    private final String code;
    private final int seconds;

    MonitoringInterval(String code, int seconds) {
        this.code = code;
        this.seconds = seconds;
    }

    public String getCode() { return code; }
    public int getSeconds() { return seconds; }

    public static MonitoringInterval fromCode(String code) {
        if (code == null || code.isBlank()) {
            return M5;
        }
        String normalized = code.trim().toLowerCase();
        for (MonitoringInterval interval : values()) {
            if (interval.code.equals(normalized) || interval.name().equalsIgnoreCase(normalized)) {
                return interval;
            }
        }
        throw new IllegalArgumentException("Unsupported interval '" + code + "'. Allowed: 1m, 5m, 10m, 15m, 30m, 1h");
    }
}
