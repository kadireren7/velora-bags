package com.velora.bags.mapper;

import com.velora.bags.dto.response.CartItemResponse;
import com.velora.bags.entity.CartItem;
import com.velora.bags.entity.Product;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class CartMapper {

    public CartItemResponse toItemResponse(CartItem item) {
        Product p = item.getProduct();
        BigDecimal lineTotal = p.getPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
        return new CartItemResponse(item.getId(), p.getId(), p.getName(), p.getSlug(), p.getMainImageUrl(),
                p.getColor(), p.getPrice(), item.getQuantity(), p.isPurchasable() ? p.getStock() : 0, lineTotal);
    }
}
