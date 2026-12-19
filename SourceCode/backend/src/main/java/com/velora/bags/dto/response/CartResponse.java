package com.velora.bags.dto.response;

import java.math.BigDecimal;
import java.util.List;

public record CartResponse(
        List<CartItemResponse> items,
        int totalQuantity,
        BigDecimal subtotal,
        BigDecimal shippingFee,
        BigDecimal total,
        BigDecimal freeShippingThreshold
) {
}
