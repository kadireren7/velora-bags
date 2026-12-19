package com.velora.bags.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
        @NotBlank(message = "E-posta zorunludur.") @Email(message = "Geçerli bir e-posta adresi girin.") String email,
        @NotBlank(message = "Parola zorunludur.") String password
) {
}
