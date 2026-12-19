package com.velora.bags.dto.response;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderResponse(
        Long id,
        String orderNumber,
        String status,
        String fullName,
        String email,
        String phone,
        String address,
        String city,
        String district,
        String paymentMethod,
        BigDecimal subtotal,
        BigDecimal shippingFee,
        BigDecimal total,
        int itemCount,
        List<OrderItemResponse> items,
        Long userId,
        Instant createdAt
) {
}
