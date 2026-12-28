package com.apiguard.common;

import com.apiguard.config.AppProperties;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.net.InetAddress;
import java.net.URI;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class SsrfProtectedHttpClientTest {

    private SsrfProtectedHttpClient client;

    @BeforeEach
    void setUp() {
        AppProperties props = new AppProperties();
        client = new SsrfProtectedHttpClient(props) {
            @Override
            protected InetAddress[] resolveHost(String host) throws java.io.IOException {
                if ("public.example".equals(host)) {
                    return new InetAddress[]{InetAddress.getByAddress(new byte[]{93, (byte) 184, (byte) 216, 34})};
                }
                if ("rebinding.example".equals(host)) {
                    return new InetAddress[]{InetAddress.getByAddress(new byte[]{10, 0, 0, 5})};
                }
                return new InetAddress[]{InetAddress.getByAddress(new byte[]{127, 0, 0, 1})};
            }
        };
    }

    @Test
    void blocksNonHttpSchemes() {
        assertThrows(BadRequestException.class, () -> client.validateTargetUri(URI.create("file:///etc/passwd")));
        assertThrows(BadRequestException.class, () -> client.validateTargetUri(URI.create("ftp://public.example/file")));
    }

    @Test
    void blocksEmbeddedCredentials() {
        assertThrows(BadRequestException.class, () -> client.validateTargetUri(URI.create("https://user:pass@public.example/api")));
    }

    @Test
    void blocksLocalhostAndInternalHostnames() {
        assertThrows(BadRequestException.class, () -> client.validateTargetUri(URI.create("http://localhost:8080/actuator")));
        assertThrows(BadRequestException.class, () -> client.validateTargetUri(URI.create("http://metadata.google.internal/computeMetadata/v1/")));
        assertThrows(BadRequestException.class, () -> client.validateTargetUri(URI.create("http://service.local/health")));
    }

    @Test
    void blocksPrivateAndMetadataAddresses() throws Exception {
        assertTrue(SsrfProtectedHttpClient.isBlockedAddress(InetAddress.getByAddress(new byte[]{127, 0, 0, 1})));
        assertTrue(SsrfProtectedHttpClient.isBlockedAddress(InetAddress.getByAddress(new byte[]{10, 0, 0, 1})));
        assertTrue(SsrfProtectedHttpClient.isBlockedAddress(InetAddress.getByAddress(new byte[]{(byte) 172, 16, 0, 1})));
        assertTrue(SsrfProtectedHttpClient.isBlockedAddress(InetAddress.getByAddress(new byte[]{(byte) 192, (byte) 168, 1, 10})));
        assertTrue(SsrfProtectedHttpClient.isBlockedAddress(InetAddress.getByAddress(new byte[]{(byte) 169, (byte) 254, (byte) 169, (byte) 254})));
        assertTrue(SsrfProtectedHttpClient.isBlockedAddress(InetAddress.getByName("::1")));
        assertTrue(SsrfProtectedHttpClient.isBlockedAddress(InetAddress.getByName("::ffff:127.0.0.1")));
        assertFalse(SsrfProtectedHttpClient.isBlockedAddress(InetAddress.getByAddress(new byte[]{93, (byte) 184, (byte) 216, 34})));
    }

    @Test
    void blocksDnsResolvingToPrivateIp() {
        assertThrows(BadRequestException.class, () -> client.validateTargetUri(URI.create("https://rebinding.example/secret")));
    }

    @Test
    void allowsPublicHttpsDestination() {
        URI uri = URI.create("https://public.example/v1/users");
        assertTrue(client.validateTargetUri(uri).equals(uri));
    }
}
