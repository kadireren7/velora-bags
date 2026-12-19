package com.velora.bags.dto.response;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record ProductResponse(
        Long id,
        String name,
        String slug,
        String description,
        CategoryResponse category,
        BigDecimal price,
        BigDecimal compareAtPrice,
        Integer discountPercent,
        int stock,
        boolean inStock,
        String color,
        String material,
        String dimensions,
        boolean newSeason,
        boolean bestSeller,
        boolean active,
        List<String> images,
        Instant createdAt
) {
}
