package com.apiguard.security;

import com.apiguard.config.AppProperties;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import static org.junit.jupiter.api.Assertions.*;

class RateLimitFilterTest {

    private RateLimitFilter filter;
    private AppProperties props;

    @BeforeEach
    void setUp() {
        props = new AppProperties();
        props.getRateLimit().setAuthPerMinute(2);
        props.getRateLimit().setExplorerPerMinute(1);
        props.getRateLimit().setReportsPerMinute(1);

        ObjectMapper mapper = new ObjectMapper();
        mapper.registerModule(new JavaTimeModule());
        filter = new RateLimitFilter(props, mapper);
    }

    @Test
    void unrestrictedPathPassesThrough() throws Exception {
        MockHttpServletRequest req = new MockHttpServletRequest("GET", "/api/v1/projects");
        MockHttpServletResponse res = new MockHttpServletResponse();
        MockFilterChain chain = new MockFilterChain();

        filter.doFilter(req, res, chain);

        assertEquals(200, res.getStatus());
        assertNotNull(chain.getRequest());
    }

    @Test
    void authEndpointEnforcesLimitAndReturns429WithRetryAfter() throws Exception {
        for (int i = 0; i < 2; i++) {
            MockHttpServletRequest req = new MockHttpServletRequest("POST", "/api/v1/auth/login");
            req.setRemoteAddr("198.51.100.10");
            MockHttpServletResponse res = new MockHttpServletResponse();
            filter.doFilter(req, res, new MockFilterChain());
            assertEquals(200, res.getStatus());
        }

        MockHttpServletRequest blockedReq = new MockHttpServletRequest("POST", "/api/v1/auth/login");
        blockedReq.setRemoteAddr("198.51.100.10");
        MockHttpServletResponse blockedRes = new MockHttpServletResponse();
        MockFilterChain blockedChain = new MockFilterChain();

        filter.doFilter(blockedReq, blockedRes, blockedChain);

        assertEquals(429, blockedRes.getStatus());
        assertNull(blockedChain.getRequest());
        assertNotNull(blockedRes.getHeader("Retry-After"));
        assertTrue(blockedRes.getContentAsString().contains("RATE_LIMIT_EXCEEDED"));
    }

    @Test
    void explorerBucketIsIsolatedPerRemoteAddr() throws Exception {
        MockHttpServletRequest req1 = new MockHttpServletRequest("POST", "/api/v1/explorer/execute");
        req1.setRemoteAddr("203.0.113.1");
        MockHttpServletResponse res1 = new MockHttpServletResponse();
        filter.doFilter(req1, res1, new MockFilterChain());
        assertEquals(200, res1.getStatus());

        MockHttpServletRequest req1Blocked = new MockHttpServletRequest("POST", "/api/v1/explorer/execute");
        req1Blocked.setRemoteAddr("203.0.113.1");
        MockHttpServletResponse res1Blocked = new MockHttpServletResponse();
        filter.doFilter(req1Blocked, res1Blocked, new MockFilterChain());
        assertEquals(429, res1Blocked.getStatus());

        MockHttpServletRequest req2 = new MockHttpServletRequest("POST", "/api/v1/explorer/execute");
        req2.setRemoteAddr("203.0.113.2");
        MockHttpServletResponse res2 = new MockHttpServletResponse();
        filter.doFilter(req2, res2, new MockFilterChain());
        assertEquals(200, res2.getStatus());
    }

    @Test
    void spoofedXForwardedForHeaderCannotBypassRateLimit() throws Exception {
        MockHttpServletRequest first = new MockHttpServletRequest("POST", "/api/v1/explorer/execute");
        first.setRemoteAddr("198.51.100.50");
        first.addHeader("X-Forwarded-For", "203.0.113.10");
        MockHttpServletResponse firstRes = new MockHttpServletResponse();
        filter.doFilter(first, firstRes, new MockFilterChain());
        assertEquals(200, firstRes.getStatus());

        MockHttpServletRequest spoofed = new MockHttpServletRequest("POST", "/api/v1/explorer/execute");
        spoofed.setRemoteAddr("198.51.100.50");
        spoofed.addHeader("X-Forwarded-For", "203.0.113.99");
        MockHttpServletResponse spoofedRes = new MockHttpServletResponse();
        MockFilterChain spoofedChain = new MockFilterChain();
        filter.doFilter(spoofed, spoofedRes, spoofedChain);

        assertEquals(429, spoofedRes.getStatus());
        assertNull(spoofedChain.getRequest());
    }

    @Test
    void reportExportPathEnforcesReportBucket() throws Exception {
        MockHttpServletRequest first = new MockHttpServletRequest("GET", "/api/v1/reports/123/export");
        first.setRemoteAddr("192.0.2.5");
        MockHttpServletResponse firstRes = new MockHttpServletResponse();
        filter.doFilter(first, firstRes, new MockFilterChain());
        assertEquals(200, firstRes.getStatus());

        MockHttpServletRequest second = new MockHttpServletRequest("GET", "/api/v1/reports/123/export");
        second.setRemoteAddr("192.0.2.5");
        MockHttpServletResponse secondRes = new MockHttpServletResponse();
        filter.doFilter(second, secondRes, new MockFilterChain());
        assertEquals(429, secondRes.getStatus());
    }
}
