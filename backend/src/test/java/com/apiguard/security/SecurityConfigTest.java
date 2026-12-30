package com.apiguard.security;

import com.apiguard.common.PagedResponse;
import com.apiguard.config.AppProperties;
import com.apiguard.config.CorsConfig;
import com.apiguard.user.AdminUserController;
import com.apiguard.user.UserService;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpHeaders;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = AdminUserController.class)
@Import({
        SecurityConfig.class,
        JwtAuthenticationFilter.class,
        RateLimitFilter.class,
        RestAuthenticationEntryPoint.class,
        RestAccessDeniedHandler.class,
        CorsConfig.class,
        AppProperties.class
})
class SecurityConfigTest {

    @Autowired private MockMvc mockMvc;

    @MockBean private UserService userService;
    @MockBean private JwtService jwtService;
    @MockBean private CustomUserDetailsService userDetailsService;

    @Test
    void unauthenticatedRequestToProtectedEndpointReturns401() throws Exception {
        mockMvc.perform(get("/api/v1/admin/users"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    void nonAdminRequestToAdminEndpointReturns403() throws Exception {
        Claims claims = Jwts.claims().subject("u-dev").build();
        UserPrincipal dev = new UserPrincipal("u-dev", "Dev", "dev@apiguardian-demo.internal", "hash", "DEVELOPER", true);

        when(jwtService.parseClaims("dev-token")).thenReturn(Optional.of(claims));
        when(userDetailsService.loadUserById("u-dev")).thenReturn(dev);

        mockMvc.perform(get("/api/v1/admin/users")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer dev-token"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));
    }

    @Test
    void inactiveUserJwtIsRejectedWith401() throws Exception {
        Claims claims = Jwts.claims().subject("u-inactive").build();
        UserPrincipal inactiveAdmin = new UserPrincipal(
                "u-inactive", "Inactive Admin", "inactive@apiguardian-demo.internal", "hash", "ADMIN", false);

        when(jwtService.parseClaims("inactive-token")).thenReturn(Optional.of(claims));
        when(userDetailsService.loadUserById("u-inactive")).thenReturn(inactiveAdmin);

        mockMvc.perform(get("/api/v1/admin/users")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer inactive-token"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    void activeAdminRequestToAdminEndpointReturns200() throws Exception {
        Claims claims = Jwts.claims().subject("u-admin").build();
        UserPrincipal admin = new UserPrincipal("u-admin", "Admin", "admin@apiguardian-demo.internal", "hash", "ADMIN", true);

        when(jwtService.parseClaims("admin-token")).thenReturn(Optional.of(claims));
        when(userDetailsService.loadUserById("u-admin")).thenReturn(admin);
        when(userService.listAllUsers(isNull(), any(Pageable.class)))
                .thenReturn(new PagedResponse<>(List.of(), 0, 20, 0L, 0, true, true));

        mockMvc.perform(get("/api/v1/admin/users")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer admin-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.page").value(0));
    }
}
