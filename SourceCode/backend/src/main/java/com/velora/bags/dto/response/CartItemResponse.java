package com.velora.bags.dto.response;

import java.math.BigDecimal;

public record CartItemResponse(
        Long id,
        Long productId,
        String productName,
        String productSlug,
        String imageUrl,
        String color,
        BigDecimal unitPrice,
        int quantity,
        int availableStock,
        BigDecimal lineTotal
) {
}
