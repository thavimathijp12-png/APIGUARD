package com.apiguard.common;

import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class PagedResponseTest {

    @Test
    void fromMapsSpringPageMetadataCorrectly() {
        Page<String> page = new PageImpl<>(List.of("api-1", "api-2"), PageRequest.of(0, 2), 5);

        PagedResponse<String> response = PagedResponse.from(page);

        assertEquals(List.of("api-1", "api-2"), response.getContent());
        assertEquals(0, response.getPage());
        assertEquals(2, response.getSize());
        assertEquals(5L, response.getTotalElements());
        assertEquals(3, response.getTotalPages());
        assertTrue(response.isFirst());
        assertFalse(response.isLast());
    }

    @Test
    void fromHandlesEmptyLastPage() {
        Page<String> page = new PageImpl<>(List.of(), PageRequest.of(0, 10), 0);

        PagedResponse<String> response = PagedResponse.from(page);

        assertTrue(response.getContent().isEmpty());
        assertEquals(0L, response.getTotalElements());
        assertEquals(0, response.getTotalPages());
        assertTrue(response.isFirst());
        assertTrue(response.isLast());
    }
}
