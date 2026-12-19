package com.velora.bags.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record UpdateCartItemRequest(
        @NotNull @Min(value = 1, message = "Adet en az 1 olmalıdır.") @Max(value = 99) Integer quantity
) {
}
