package com.apiguard.auth;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockHttpServletRequest;

import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class AuthControllerClientIpTest {

    @Mock private AuthService authService;

    @Test
    void loginIgnoresSpoofedXForwardedForAndUsesRemoteAddr() {
        AuthController controller = new AuthController(authService);
        AuthDtos.LoginRequest req = new AuthDtos.LoginRequest("user@apiguardian-demo.internal", "password123");

        MockHttpServletRequest httpRequest = new MockHttpServletRequest("POST", "/api/v1/auth/login");
        httpRequest.setRemoteAddr("198.51.100.77");
        httpRequest.addHeader("X-Forwarded-For", "203.0.113.200");
        httpRequest.addHeader("User-Agent", "JUnit");

        controller.login(req, httpRequest);

        verify(authService).login(eq(req), eq("198.51.100.77"), eq("JUnit"));
    }

    @Test
    void loginFallsBackToUnknownWhenRemoteAddrBlank() {
        AuthController controller = new AuthController(authService);
        AuthDtos.LoginRequest req = new AuthDtos.LoginRequest("user@apiguardian-demo.internal", "password123");

        MockHttpServletRequest httpRequest = new MockHttpServletRequest("POST", "/api/v1/auth/login");
        httpRequest.setRemoteAddr("   ");
        httpRequest.addHeader("X-Forwarded-For", "203.0.113.200");

        controller.login(req, httpRequest);

        verify(authService).login(eq(req), eq("unknown"), eq(null));
    }
}
