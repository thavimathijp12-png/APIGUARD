package com.apiguard.common;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import jakarta.validation.Path;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.core.MethodParameter;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.validation.BeanPropertyBindingResult;
import org.springframework.validation.FieldError;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;

import java.lang.reflect.Method;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class GlobalExceptionHandlerTest {

    private GlobalExceptionHandler handler;
    private MockHttpServletRequest request;

    @BeforeEach
    void setUp() {
        handler = new GlobalExceptionHandler();
        request = new MockHttpServletRequest("GET", "/api/v1/test");
    }

    @Test
    void handleNotFoundReturns404() {
        ResponseEntity<ApiErrorResponse> res = handler.handleNotFound(
                new ResourceNotFoundException("Endpoint not found"), request);

        assertEquals(HttpStatus.NOT_FOUND, res.getStatusCode());
        assertNotNull(res.getBody());
        assertEquals("NOT_FOUND", res.getBody().getCode());
        assertEquals("Endpoint not found", res.getBody().getMessage());
        assertEquals("/api/v1/test", res.getBody().getPath());
        assertNotNull(res.getBody().getTimestamp());
    }

    @Test
    void handleBadRequestUsesExceptionCode() {
        ResponseEntity<ApiErrorResponse> res = handler.handleBadRequest(
                new BadRequestException("SSRF_BLOCKED", "Private IP blocked"), request);

        assertEquals(HttpStatus.BAD_REQUEST, res.getStatusCode());
        assertNotNull(res.getBody());
        assertEquals("SSRF_BLOCKED", res.getBody().getCode());
        assertEquals("Private IP blocked", res.getBody().getMessage());
    }

    @Test
    void handleConflictReturns409() {
        ResponseEntity<ApiErrorResponse> res = handler.handleConflict(
                new ConflictException("Slug already exists"), request);

        assertEquals(HttpStatus.CONFLICT, res.getStatusCode());
        assertEquals("CONFLICT", res.getBody().getCode());
        assertEquals("Slug already exists", res.getBody().getMessage());
    }

    @Test
    void handleUnauthorizedReturns401() {
        ResponseEntity<ApiErrorResponse> res = handler.handleUnauthorized(
                new UnauthorizedException("Token expired"), request);

        assertEquals(HttpStatus.UNAUTHORIZED, res.getStatusCode());
        assertEquals("UNAUTHORIZED", res.getBody().getCode());
    }

    @Test
    void handleBadCredentialsDoesNotLeakInternalDetail() {
        ResponseEntity<ApiErrorResponse> res = handler.handleBadCredentials(
                new BadCredentialsException("User hash mismatch for admin@internal"), request);

        assertEquals(HttpStatus.UNAUTHORIZED, res.getStatusCode());
        assertEquals("INVALID_CREDENTIALS", res.getBody().getCode());
        assertEquals("Invalid email or password", res.getBody().getMessage());
    }

    @Test
    void handleDisabledReturns403WithAccountDisabledCode() {
        ResponseEntity<ApiErrorResponse> res = handler.handleDisabled(
                new DisabledException("disabled"), request);

        assertEquals(HttpStatus.FORBIDDEN, res.getStatusCode());
        assertEquals("ACCOUNT_DISABLED", res.getBody().getCode());
    }

    @Test
    void handleForbiddenUsesDefaultMessageWhenBlank() {
        ResponseEntity<ApiErrorResponse> res = handler.handleForbidden(
                new AccessDeniedException("   "), request);

        assertEquals(HttpStatus.FORBIDDEN, res.getStatusCode());
        assertEquals("FORBIDDEN", res.getBody().getCode());
        assertEquals("You do not have permission to perform this action", res.getBody().getMessage());
    }

    @Test
    void handleValidationCollectsFirstErrorPerField() throws Exception {
        BeanPropertyBindingResult binding = new BeanPropertyBindingResult(new Object(), "payload");
        binding.addError(new FieldError("payload", "email", "must be a valid email"));
        binding.addError(new FieldError("payload", "email", "must not be blank"));
        binding.addError(new FieldError("payload", "name", "is required"));

        Method dummy = GlobalExceptionHandlerTest.class.getDeclaredMethod("handleValidationCollectsFirstErrorPerField");
        MethodArgumentNotValidException ex = new MethodArgumentNotValidException(new MethodParameter(dummy, -1), binding);

        ResponseEntity<ApiErrorResponse> res = handler.handleValidation(ex, request);

        assertEquals(HttpStatus.BAD_REQUEST, res.getStatusCode());
        assertEquals("VALIDATION_ERROR", res.getBody().getCode());
        assertEquals(2, res.getBody().getFieldErrors().size());
        assertEquals("must be a valid email", res.getBody().getFieldErrors().get("email"));
        assertEquals("is required", res.getBody().getFieldErrors().get("name"));
    }

    @Test
    @SuppressWarnings("unchecked")
    void handleConstraintViolationMapsPropertyPaths() {
        ConstraintViolation<Object> violation = mock(ConstraintViolation.class);
        Path path = mock(Path.class);
        when(path.toString()).thenReturn("size");
        when(violation.getPropertyPath()).thenReturn(path);
        when(violation.getMessage()).thenReturn("must be less than or equal to 100");

        ResponseEntity<ApiErrorResponse> res = handler.handleConstraint(
                new ConstraintViolationException(Set.of(violation)), request);

        assertEquals(HttpStatus.BAD_REQUEST, res.getStatusCode());
        assertEquals("VALIDATION_ERROR", res.getBody().getCode());
        assertEquals("must be less than or equal to 100", res.getBody().getFieldErrors().get("size"));
    }

    @Test
    void handleMalformedReturns400GenericMessage() {
        ResponseEntity<ApiErrorResponse> res = handler.handleMalformed(
                new IllegalArgumentException("secret internal detail"), request);

        assertEquals(HttpStatus.BAD_REQUEST, res.getStatusCode());
        assertEquals("MALFORMED_REQUEST", res.getBody().getCode());
        assertEquals("Invalid or malformed request payload or parameter", res.getBody().getMessage());
    }

    @Test
    void handleMethodNotAllowedReturns405() {
        ResponseEntity<ApiErrorResponse> res = handler.handleMethodNotAllowed(
                new HttpRequestMethodNotSupportedException("DELETE"), request);

        assertEquals(HttpStatus.METHOD_NOT_ALLOWED, res.getStatusCode());
        assertEquals("METHOD_NOT_ALLOWED", res.getBody().getCode());
    }

    @Test
    void handleUnexpectedHidesInternalExceptionMessage() {
        ResponseEntity<ApiErrorResponse> res = handler.handleUnexpected(
                new RuntimeException("JDBC password rejected"), request);

        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, res.getStatusCode());
        assertEquals("INTERNAL_ERROR", res.getBody().getCode());
        assertEquals("An unexpected error occurred", res.getBody().getMessage());
        assertFalse(res.getBody().getMessage().contains("JDBC"));
    }
}
