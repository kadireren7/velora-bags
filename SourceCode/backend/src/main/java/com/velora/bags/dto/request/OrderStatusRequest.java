package com.velora.bags.dto.request;

import com.velora.bags.entity.OrderStatus;
import jakarta.validation.constraints.NotNull;

public record OrderStatusRequest(@NotNull(message = "Durum seçilmelidir.") OrderStatus status) {
}
