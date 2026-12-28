package com.apiguard.analytics;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Pure statistical calculations over real recorded latency and outcome samples.
 * Never fabricates synthetic values when no data exists.
 */
public final class AnalyticsCalculator {

    private AnalyticsCalculator() {
    }

    public static double average(List<Long> values) {
        if (values == null || values.isEmpty()) return 0.0;
        long sum = 0;
        for (Long v : values) {
            sum += v;
        }
        return round2((double) sum / values.size());
    }

    public static long min(List<Long> values) {
        if (values == null || values.isEmpty()) return 0L;
        return Collections.min(values);
    }

    public static long max(List<Long> values) {
        if (values == null || values.isEmpty()) return 0L;
        return Collections.max(values);
    }

    /**
     * Nearest-rank percentile calculation on a sorted copy of the input values.
     */
    public static double percentile(List<Long> values, double percentile) {
        if (values == null || values.isEmpty()) return 0.0;
        List<Long> sorted = new ArrayList<>(values);
        Collections.sort(sorted);
        int index = (int) Math.ceil((percentile / 100.0) * sorted.size()) - 1;
        index = Math.max(0, Math.min(index, sorted.size() - 1));
        return round2(sorted.get(index));
    }

    public static double rate(long part, long total) {
        if (total <= 0) return 0.0;
        return round2((part * 100.0) / total);
    }

    public static double round2(double value) {
        return Math.round(value * 100.0) / 100.0;
    }
}
