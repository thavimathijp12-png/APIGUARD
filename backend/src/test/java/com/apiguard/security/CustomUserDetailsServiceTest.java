package com.apiguard.security;

import com.apiguard.user.Role;
import com.apiguard.user.User;
import com.apiguard.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CustomUserDetailsServiceTest {

    @Mock private UserRepository userRepository;

    private CustomUserDetailsService service;

    @BeforeEach
    void setUp() {
        service = new CustomUserDetailsService(userRepository);
    }

    @Test
    void loadUserByUsernameReturnsPrincipalWithRoleAuthority() {
        Role role = new Role();
        role.setName("QA_ENGINEER");
        User user = new User();
        user.setId("u-1");
        user.setFullName("Amaya");
        user.setEmail("amaya@apiguardian-demo.internal");
        user.setPasswordHash("encoded-hash");
        user.setRole(role);
        user.setActive(true);

        when(userRepository.findByEmailIgnoreCase("AMAYA@apiguardian-demo.internal")).thenReturn(Optional.of(user));

        UserDetails details = service.loadUserByUsername("AMAYA@apiguardian-demo.internal");

        assertInstanceOf(UserPrincipal.class, details);
        assertEquals("amaya@apiguardian-demo.internal", details.getUsername());
        assertEquals("encoded-hash", details.getPassword());
        assertTrue(details.isEnabled());
        assertTrue(details.isAccountNonLocked());
        assertEquals(1, details.getAuthorities().size());
        assertEquals("ROLE_QA_ENGINEER", details.getAuthorities().iterator().next().getAuthority());
    }

    @Test
    void loadUserByUsernameThrowsWhenEmailMissing() {
        when(userRepository.findByEmailIgnoreCase("missing@apiguardian-demo.internal")).thenReturn(Optional.empty());

        UsernameNotFoundException ex = assertThrows(UsernameNotFoundException.class,
                () -> service.loadUserByUsername("missing@apiguardian-demo.internal"));
        assertTrue(ex.getMessage().contains("missing@apiguardian-demo.internal"));
    }

    @Test
    void loadUserByIdReturnsPrincipalAndDefaultsNullRoleToDeveloper() {
        User user = new User();
        user.setId("u-2");
        user.setFullName("Dev");
        user.setEmail("dev@apiguardian-demo.internal");
        user.setPasswordHash("hash");
        user.setRole(null);
        user.setActive(true);

        when(userRepository.findById("u-2")).thenReturn(Optional.of(user));

        UserPrincipal principal = service.loadUserById("u-2");

        assertEquals("u-2", principal.getId());
        assertEquals("ROLE_DEVELOPER", principal.getAuthorities().iterator().next().getAuthority());
    }

    @Test
    void loadUserByIdThrowsWhenUserMissing() {
        when(userRepository.findById("u-missing")).thenReturn(Optional.empty());

        assertThrows(UsernameNotFoundException.class, () -> service.loadUserById("u-missing"));
    }

    @Test
    void inactiveUserMapsToDisabledAndLockedPrincipal() {
        Role role = new Role();
        role.setName("DEVELOPER");
        User user = new User();
        user.setId("u-3");
        user.setEmail("inactive@apiguardian-demo.internal");
        user.setPasswordHash("hash");
        user.setRole(role);
        user.setActive(false);

        when(userRepository.findByEmailIgnoreCase("inactive@apiguardian-demo.internal")).thenReturn(Optional.of(user));

        UserDetails details = service.loadUserByUsername("inactive@apiguardian-demo.internal");

        assertFalse(details.isEnabled());
        assertFalse(details.isAccountNonLocked());
    }
}
