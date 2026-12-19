package com.velora.bags.dto.request;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;

/** Used by the admin panel to create or update a product. */
public record ProductRequest(
        @NotBlank(message = "Ürün adı zorunludur.") @Size(min = 2, max = 120) String name,
        @NotBlank(message = "Açıklama zorunludur.") @Size(min = 10, max = 4000) String description,
        @NotNull(message = "Kategori seçilmelidir.") Long categoryId,
        @NotNull(message = "Fiyat zorunludur.")
        @DecimalMin(value = "0.01", message = "Fiyat 0'dan büyük olmalıdır.")
        @DecimalMax(value = "99999999.99") @Digits(integer = 8, fraction = 2) BigDecimal price,
        @DecimalMin(value = "0.01") @DecimalMax(value = "99999999.99") @Digits(integer = 8, fraction = 2) BigDecimal compareAtPrice,
        @NotNull(message = "Stok zorunludur.") @Min(value = 0, message = "Stok negatif olamaz.") @Max(100000) Integer stock,
        @Size(max = 60) String color,
        @Size(max = 80) String material,
        @Size(max = 80) String dimensions,
        @NotEmpty(message = "En az bir ürün görseli ekleyin.") @Size(max = 8) List<@NotBlank @Size(max = 255) String> imageUrls,
        // Wrapper types: a missing field is accepted (null) instead of failing JSON parsing.
        Boolean newSeason,
        Boolean bestSeller,
        Boolean active
) {
}
