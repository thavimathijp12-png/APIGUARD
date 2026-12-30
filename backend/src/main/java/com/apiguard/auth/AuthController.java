package com.apiguard.auth;

import com.apiguard.common.MessageResponse;
import com.apiguard.security.CurrentUser;
import com.apiguard.security.UserPrincipal;
import com.apiguard.user.UserDtos;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Authentication", description = "Registration, login, JWT refresh rotation, logout, and profile")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthDtos.AuthResponse> register(
            @Valid @RequestBody AuthDtos.RegisterRequest request,
            HttpServletRequest httpRequest) {
        AuthDtos.AuthResponse response = authService.register(
                request, clientIp(httpRequest), httpRequest.getHeader("User-Agent"));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public AuthDtos.AuthResponse login(
            @Valid @RequestBody AuthDtos.LoginRequest request,
            HttpServletRequest httpRequest) {
        return authService.login(request, clientIp(httpRequest), httpRequest.getHeader("User-Agent"));
    }

    @PostMapping("/refresh")
    public AuthDtos.AuthResponse refresh(
            @Valid @RequestBody AuthDtos.RefreshRequest request,
            HttpServletRequest httpRequest) {
        return authService.refresh(request, clientIp(httpRequest), httpRequest.getHeader("User-Agent"));
    }

    @PostMapping("/logout")
    public MessageResponse logout(
            @CurrentUser UserPrincipal user,
            @RequestBody(required = false) AuthDtos.LogoutRequest request,
            HttpServletRequest httpRequest) {
        authService.logout(user, request, clientIp(httpRequest), httpRequest.getHeader("User-Agent"));
        return new MessageResponse("Logged out successfully");
    }

    @GetMapping("/me")
    public UserDtos.UserProfileResponse me(@CurrentUser UserPrincipal user) {
        return authService.getCurrentProfile(user);
    }

    private String clientIp(HttpServletRequest request) {
        // Never trust raw client-supplied X-Forwarded-For without trusted proxy configuration.
        // Behind a trusted reverse proxy, configure server.forward-headers-strategy appropriately.
        String remoteAddr = request.getRemoteAddr();
        return (remoteAddr != null && !remoteAddr.isBlank()) ? remoteAddr : "unknown";
    }
}
