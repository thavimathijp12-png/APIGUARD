package com.apiguard.security;

import com.apiguard.config.AppProperties;
import io.jsonwebtoken.Claims;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Base64;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class JwtServiceTest {

    private JwtService jwtService;

    @BeforeEach
    void setUp() {
        AppProperties props = new AppProperties();
        String testSecret = Base64.getEncoder().encodeToString("test-only-signing-key-minimum-32-bytes-long!".getBytes());
        props.getJwt().setSecret(testSecret);
        props.getJwt().setAccessExpirationMs(60_000L);
        props.getJwt().setIssuer("apiguard-test");
        jwtService = new JwtService(props);
    }

    @Test
    void generatesAndParsesValidAccessToken() {
        UserPrincipal principal = new UserPrincipal("user-1", "Alice Dev", "alice@example.com", "hash", "DEVELOPER", true);
        String token = jwtService.generateAccessToken(principal);

        Optional<Claims> claims = jwtService.parseClaims(token);
        assertTrue(claims.isPresent());
        assertEquals("user-1", claims.get().getSubject());
        assertEquals("DEVELOPER", claims.get().get("role", String.class));
        assertEquals("alice@example.com", claims.get().get("email", String.class));
    }

    @Test
    void rejectsTamperedToken() {
        UserPrincipal principal = new UserPrincipal("user-1", "Alice Dev", "alice@example.com", "hash", "DEVELOPER", true);
        String token = jwtService.generateAccessToken(principal);
        String tampered = token.substring(0, token.length() - 3) + "xyz";

        assertTrue(jwtService.parseClaims(tampered).isEmpty());
    }

    @Test
    void rejectsMissingSecretAtStartup() {
        AppProperties props = new AppProperties();
        props.getJwt().setSecret("");
        assertThrows(IllegalStateException.class, () -> new JwtService(props));
    }

    @Test
    void producesDeterministicSha256HashForOpaqueTokens() {
        String raw = jwtService.generateOpaqueRefreshToken();
        assertFalse(raw.isBlank());
        String hash1 = jwtService.hashToken(raw);
        String hash2 = jwtService.hashToken(raw);
        assertEquals(hash1, hash2);
        assertNotEquals(raw, hash1);
        assertEquals(64, hash1.length());
    }
}
