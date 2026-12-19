package com.velora.bags.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
        @NotBlank(message = "Ad soyad zorunludur.") @Size(min = 2, max = 100) String fullName,
        @Pattern(regexp = "^$|^[0-9+()\\s-]{10,20}$", message = "Geçerli bir telefon numarası girin.") String phone,
        @Size(max = 255) String address,
        @Size(max = 60) String city,
        @Size(max = 60) String district
) {
}
