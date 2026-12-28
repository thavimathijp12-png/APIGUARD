package com.apiguard.analytics;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

class AnalyticsCalculatorTest {

    @Test
    void handlesEmptySamplesHonestlyWithZeros() {
        assertEquals(0.0, AnalyticsCalculator.average(List.of()));
        assertEquals(0L, AnalyticsCalculator.min(List.of()));
        assertEquals(0L, AnalyticsCalculator.max(List.of()));
        assertEquals(0.0, AnalyticsCalculator.percentile(List.of(), 95));
        assertEquals(0.0, AnalyticsCalculator.rate(0, 0));
    }

    @Test
    void calculatesAccuratePercentilesAndRates() {
        List<Long> samples = List.of(10L, 20L, 30L, 40L, 50L, 60L, 70L, 80L, 90L, 100L);
        assertEquals(55.0, AnalyticsCalculator.average(samples));
        assertEquals(10L, AnalyticsCalculator.min(samples));
        assertEquals(100L, AnalyticsCalculator.max(samples));
        assertEquals(100.0, AnalyticsCalculator.percentile(samples, 95));
        assertEquals(90.0, AnalyticsCalculator.percentile(samples, 90));
        assertEquals(80.0, AnalyticsCalculator.rate(8, 10));
    }
}
