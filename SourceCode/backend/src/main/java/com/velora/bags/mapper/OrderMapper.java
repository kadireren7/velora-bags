package com.velora.bags.mapper;

import com.velora.bags.dto.response.OrderItemResponse;
import com.velora.bags.dto.response.OrderResponse;
import com.velora.bags.entity.Order;
import com.velora.bags.entity.OrderItem;
import org.springframework.stereotype.Component;

@Component
public class OrderMapper {

    public OrderResponse toResponse(Order order) {
        return new OrderResponse(
                order.getId(), order.getOrderNumber(), order.getStatus().name(),
                order.getFullName(), order.getEmail(), order.getPhone(),
                order.getAddress(), order.getCity(), order.getDistrict(), order.getPaymentMethod(),
                order.getSubtotal(), order.getShippingFee(), order.getTotal(),
                order.getItems().stream().mapToInt(OrderItem::getQuantity).sum(),
                order.getItems().stream().map(this::toItemResponse).toList(),
                order.getUser().getId(),
                order.getCreatedAt());
    }

    private OrderItemResponse toItemResponse(OrderItem item) {
        // Values come from the snapshot columns, not from the current product.
        return new OrderItemResponse(item.getId(), item.getProduct().getId(), item.getProductName(),
                item.getProductImageUrl(), item.getUnitPrice(), item.getQuantity(), item.getLineTotal());
    }
}
