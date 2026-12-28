package com.apiguard.testing;

import com.apiguard.common.OutboundHttpResult;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class AssertionEvaluatorTest {

    private final AssertionEvaluator evaluator = new AssertionEvaluator();

    @Test
    void evaluatesStatusJsonPathHeaderAndLatencyAssertions() {
        OutboundHttpResult res = new OutboundHttpResult(
                200,
                Map.of("Content-Type", "application/json"),
                "{\"status\":\"ok\",\"data\":{\"count\":5}}",
                120L,
                40L,
                false,
                "https://api.example.com/health",
                null
        );

        TestAssertion jsonEquals = assertion("JSON_PATH", "$.status", "EQUALS", "ok");
        TestAssertion jsonGt = assertion("JSON_PATH", "$.data.count", "GREATER_THAN", "3");
        TestAssertion latency = assertion("RESPONSE_TIME", null, "LESS_THAN", "500");
        TestAssertion header = assertion("HEADER", "content-type", "CONTAINS", "application/json");

        List<TestingDtos.AssertionResult> outcomes = evaluator.evaluateAll(
                200, List.of(jsonEquals, jsonGt, latency, header), res
        );

        assertTrue(outcomes.stream().allMatch(TestingDtos.AssertionResult::passed));
    }

    @Test
    void failsWhenStatusOrJsonPathDoesNotMatch() {
        OutboundHttpResult res = new OutboundHttpResult(
                500, Map.of(), "{\"error\":\"fail\"}", 900L, 16L, false, "https://api.example.com", null
        );
        TestAssertion missing = assertion("JSON_PATH", "$.missing", "EXISTS", "");
        List<TestingDtos.AssertionResult> outcomes = evaluator.evaluateAll(200, List.of(missing), res);
        assertFalse(outcomes.get(0).passed());
        assertFalse(outcomes.get(1).passed());
    }

    private TestAssertion assertion(String type, String path, String op, String expected) {
        TestAssertion a = new TestAssertion();
        a.setAssertionType(type);
        a.setFieldPath(path);
        a.setOperator(op);
        a.setExpectedValue(expected);
        return a;
    }
}
