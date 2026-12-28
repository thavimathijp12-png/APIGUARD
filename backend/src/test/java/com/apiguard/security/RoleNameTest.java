package com.apiguard.security;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class RoleNameTest {

    @Test
    void fromStringParsesCanonicalNames() {
        assertEquals(RoleName.ADMIN, RoleName.fromString("ADMIN"));
        assertEquals(RoleName.TEAM_LEAD, RoleName.fromString("TEAM_LEAD"));
        assertEquals(RoleName.DEVELOPER, RoleName.fromString("DEVELOPER"));
        assertEquals(RoleName.QA_ENGINEER, RoleName.fromString("QA_ENGINEER"));
    }

    @Test
    void fromStringNormalizesCaseSpacesHyphensAndWhitespace() {
        assertEquals(RoleName.TEAM_LEAD, RoleName.fromString("  team lead  "));
        assertEquals(RoleName.QA_ENGINEER, RoleName.fromString("qa-engineer"));
        assertEquals(RoleName.DEVELOPER, RoleName.fromString("developer"));
    }

    @Test
    void fromStringRejectsNullBlankAndUnknownRoles() {
        assertThrows(IllegalArgumentException.class, () -> RoleName.fromString(null));
        assertThrows(IllegalArgumentException.class, () -> RoleName.fromString("   "));
        assertThrows(IllegalArgumentException.class, () -> RoleName.fromString("SUPER_ADMIN"));
    }
}
