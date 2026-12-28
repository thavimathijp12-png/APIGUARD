package com.apiguard.testing;

import com.apiguard.common.OutboundHttpResult;
import com.jayway.jsonpath.JsonPath;
import com.jayway.jsonpath.PathNotFoundException;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Component
public class AssertionEvaluator {

    public List<TestingDtos.AssertionResult> evaluateAll(
            int expectedStatus,
            List<TestAssertion> assertions,
            OutboundHttpResult result
    ) {
        List<TestingDtos.AssertionResult> outcomes = new ArrayList<>();

        // Always evaluate expected HTTP status code
        String actualStatus = result.statusCode() > 0 ? String.valueOf(result.statusCode()) : "NETWORK_ERROR";
        boolean statusPassed = result.statusCode() == expectedStatus;
        outcomes.add(new TestingDtos.AssertionResult(
                "STATUS_CODE",
                "status",
                "EQUALS",
                String.valueOf(expectedStatus),
                actualStatus,
                statusPassed,
                statusPassed
                        ? "Status code matched " + expectedStatus
                        : "Expected status " + expectedStatus + " but received " + actualStatus
        ));

        for (TestAssertion assertion : assertions) {
            outcomes.add(evaluateSingle(assertion, result));
        }
        return outcomes;
    }

    private TestingDtos.AssertionResult evaluateSingle(TestAssertion a, OutboundHttpResult result) {
        String type = a.getAssertionType().trim().toUpperCase(Locale.ROOT);
        String op = a.getOperator().trim().toUpperCase(Locale.ROOT);
        String expected = a.getExpectedValue() != null ? a.getExpectedValue() : "";
        String fieldPath = a.getFieldPath();

        if (result.isNetworkError()) {
            return new TestingDtos.AssertionResult(type, fieldPath, op, expected, "NETWORK_ERROR", false,
                    "Skipped due to network error: " + result.errorMessage());
        }

        return switch (type) {
            case "STATUS_CODE" -> compare(type, "status", op, expected, String.valueOf(result.statusCode()));
            case "RESPONSE_TIME" -> compareNumeric(type, "responseTimeMs", op, expected, result.responseTimeMs());
            case "HEADER" -> {
                String headerVal = findHeaderIgnoreCase(result.responseHeaders(), fieldPath);
                yield compare(type, fieldPath, op, expected, headerVal);
            }
            case "BODY_CONTAINS" -> compare(type, "body", "CONTAINS", expected, result.responseBody());
            case "JSON_PATH" -> evaluateJsonPath(type, fieldPath, op, expected, result.responseBody());
            default -> new TestingDtos.AssertionResult(type, fieldPath, op, expected, null, false,
                    "Unsupported assertion type: " + type);
        };
    }

    private TestingDtos.AssertionResult evaluateJsonPath(String type, String path, String op,
                                                         String expected, String body) {
        if (path == null || path.isBlank()) {
            return new TestingDtos.AssertionResult(type, path, op, expected, null, false, "JSONPath expression is required");
        }
        if (body == null || body.isBlank()) {
            return new TestingDtos.AssertionResult(type, path, op, expected, null, false, "Response body is empty");
        }
        try {
            Object actualObj = JsonPath.read(body, path);
            if ("EXISTS".equals(op)) {
                boolean exists = actualObj != null;
                return new TestingDtos.AssertionResult(type, path, op, expected,
                        actualObj == null ? "null" : String.valueOf(actualObj),
                        exists, exists ? "JSONPath exists" : "JSONPath value is null");
            }
            String actualStr = actualObj == null ? null : String.valueOf(actualObj);
            if ("LESS_THAN".equals(op) || "GREATER_THAN".equals(op)) {
                if (actualObj instanceof Number num) {
                    return compareNumeric(type, path, op, expected, num.doubleValue());
                }
                return compareNumeric(type, path, op, expected, Double.parseDouble(actualStr));
            }
            return compare(type, path, op, expected, actualStr);
        } catch (PathNotFoundException e) {
            return new TestingDtos.AssertionResult(type, path, op, expected, null, false,
                    "JSONPath not found: " + path);
        } catch (Exception e) {
            return new TestingDtos.AssertionResult(type, path, op, expected, null, false,
                    "Failed to evaluate JSONPath: " + e.getMessage());
        }
    }

    private TestingDtos.AssertionResult compare(String type, String path, String op, String expected, String actual) {
        boolean passed = switch (op) {
            case "EXISTS" -> actual != null;
            case "EQUALS" -> expected.equals(actual);
            case "NOT_EQUALS" -> !expected.equals(actual);
            case "CONTAINS" -> actual != null && actual.contains(expected);
            default -> false;
        };
        String message = passed
                ? "Assertion passed (" + op + ")"
                : "Expected " + op + " '" + expected + "' but actual was '" + actual + "'";
        return new TestingDtos.AssertionResult(type, path, op, expected, actual, passed, message);
    }

    private TestingDtos.AssertionResult compareNumeric(String type, String path, String op, String expected, double actual) {
        try {
            double target = Double.parseDouble(expected.trim());
            boolean passed = switch (op) {
                case "LESS_THAN" -> actual < target;
                case "GREATER_THAN" -> actual > target;
                case "EQUALS" -> Double.compare(actual, target) == 0;
                case "NOT_EQUALS" -> Double.compare(actual, target) != 0;
                default -> false;
            };
            String message = passed
                    ? "Numeric assertion passed (" + actual + " " + op + " " + target + ")"
                    : "Expected " + actual + " to be " + op + " " + target;
            return new TestingDtos.AssertionResult(type, path, op, expected, String.valueOf(actual), passed, message);
        } catch (NumberFormatException e) {
            return new TestingDtos.AssertionResult(type, path, op, expected, String.valueOf(actual), false,
                    "Expected numeric value but got '" + expected + "'");
        }
    }

    private String findHeaderIgnoreCase(Map<String, String> headers, String name) {
        if (headers == null || name == null) return null;
        for (Map.Entry<String, String> entry : headers.entrySet()) {
            if (name.equalsIgnoreCase(entry.getKey())) {
                return entry.getValue();
            }
        }
        return null;
    }
}
