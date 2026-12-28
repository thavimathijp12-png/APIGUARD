package com.apiguard.common;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class JsonUtilsTest {

    private JsonUtils jsonUtils;

    @BeforeEach
    void setUp() {
        jsonUtils = new JsonUtils(new ObjectMapper());
    }

    @Test
    void toJsonHandlesNullAndObjects() {
        assertNull(jsonUtils.toJson(null));
        assertEquals("{\"key\":\"value\"}", jsonUtils.toJson(Map.of("key", "value")));
    }

    @Test
    void toStringMapHandlesNullBlankInvalidAndValid() {
        assertTrue(jsonUtils.toStringMap(null).isEmpty());
        assertTrue(jsonUtils.toStringMap("   ").isEmpty());
        assertTrue(jsonUtils.toStringMap("{invalid").isEmpty());

        Map<String, String> parsed = jsonUtils.toStringMap("{\"Accept\":\"application/json\"}");
        assertEquals("application/json", parsed.get("Accept"));
    }

    @Test
    void toObjectMapHandlesEdgeCases() {
        assertTrue(jsonUtils.toObjectMap(null).isEmpty());
        assertTrue(jsonUtils.toObjectMap("").isEmpty());
        assertTrue(jsonUtils.toObjectMap("not-json").isEmpty());

        Map<String, Object> parsed = jsonUtils.toObjectMap("{\"count\":3,\"ok\":true}");
        assertEquals(3, parsed.get("count"));
        assertEquals(true, parsed.get("ok"));
    }

    @Test
    void toListHandlesEdgeCasesAndTypedValues() {
        TypeReference<List<String>> typeRef = new TypeReference<>() {};
        assertTrue(jsonUtils.toList(null, typeRef).isEmpty());
        assertTrue(jsonUtils.toList(" ", typeRef).isEmpty());
        assertTrue(jsonUtils.toList("[bad", typeRef).isEmpty());
        assertEquals(List.of("a", "b"), jsonUtils.toList("[\"a\",\"b\"]", typeRef));
    }

    @Test
    void fromJsonReturnsNullForBlankOrInvalid() {
        assertNull(jsonUtils.fromJson(null, Map.class));
        assertNull(jsonUtils.fromJson("   ", Map.class));
        assertNull(jsonUtils.fromJson("{broken", Map.class));
        assertEquals("ok", jsonUtils.fromJson("{\"status\":\"ok\"}", Map.class).get("status"));
    }
}
