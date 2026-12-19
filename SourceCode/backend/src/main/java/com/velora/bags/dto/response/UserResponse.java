package com.velora.bags.dto.response;

import java.time.Instant;

/** Public user data. The password hash is never included. */
public record UserResponse(
        Long id,
        String fullName,
        String email,
        String phone,
        String address,
        String city,
        String district,
        String role,
        Instant createdAt
) {
}
