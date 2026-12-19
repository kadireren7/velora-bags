package com.velora.bags.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Registration data. Notice there is NO "role" field: a client can never
 * register itself as ADMIN. The service always assigns Role.USER.
 */
public record RegisterRequest(
        @NotBlank(message = "Ad soyad zorunludur.")
        @Size(min = 2, max = 100, message = "Ad soyad 2-100 karakter olmalıdır.")
        String fullName,

        @NotBlank(message = "E-posta zorunludur.")
        @Email(message = "Geçerli bir e-posta adresi girin.")
        @Size(max = 150)
        String email,

        @NotBlank(message = "Parola zorunludur.")
        @Size(min = 8, max = 64, message = "Parola 8-64 karakter olmalıdır.")
        @Pattern(regexp = "^(?=.*[A-Za-z])(?=.*\\d).+$", message = "Parola en az bir harf ve bir rakam içermelidir.")
        String password,

        @Pattern(regexp = "^$|^[0-9+()\\s-]{10,20}$", message = "Geçerli bir telefon numarası girin.")
        String phone
) {
}
