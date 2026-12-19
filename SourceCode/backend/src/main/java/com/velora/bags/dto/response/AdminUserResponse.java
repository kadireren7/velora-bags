package com.velora.bags.dto.response;

import java.time.Instant;

public record AdminUserResponse(
        Long id,
        String fullName,
        String email,
        String phone,
        String city,
        String role,
        boolean enabled,
        long orderCount,
        Instant createdAt
) {
}
