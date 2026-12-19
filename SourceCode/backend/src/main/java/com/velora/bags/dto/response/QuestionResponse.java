package com.velora.bags.dto.response;

import java.time.Instant;

public record QuestionResponse(
        Long id,
        Long productId,
        String productName,
        String productImageUrl,
        Long userId,
        String userName,
        String userEmail,
        String question,
        String answer,
        String status,
        String answeredBy,
        Instant createdAt,
        Instant answeredAt,
        boolean mine
) {
}
