package com.velora.bags.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

/** operation: INCREASE, DECREASE or SET. */
public record StockUpdateRequest(
        @NotNull @Pattern(regexp = "INCREASE|DECREASE|SET", message = "Geçersiz stok işlemi.") String operation,
        @NotNull(message = "Miktar zorunludur.") @Min(value = 0, message = "Miktar negatif olamaz.") @Max(100000) Integer amount
) {
}
