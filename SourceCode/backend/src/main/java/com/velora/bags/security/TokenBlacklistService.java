package com.velora.bags.security;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Keeps the ids of logged-out tokens until they expire, so a token cannot be
 * reused after logout. (In-memory: enough for a single-server course project.)
 */
@Service
public class TokenBlacklistService {

    private final Map<String, Instant> revoked = new ConcurrentHashMap<>();

    public void revoke(String tokenId, Instant expiresAt) {
        revoked.put(tokenId, expiresAt);
        revoked.entrySet().removeIf(e -> e.getValue().isBefore(Instant.now()));
    }

    public boolean isRevoked(String tokenId) {
        return tokenId != null && revoked.containsKey(tokenId);
    }
}
