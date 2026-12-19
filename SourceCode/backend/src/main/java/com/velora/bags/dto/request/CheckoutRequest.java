package com.velora.bags.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Checkout form. It contains only delivery data - no prices and no card data.
 * Products and prices are read from the user's cart and the database.
 */
public record CheckoutRequest(
        @NotBlank(message = "Ad soyad zorunludur.") @Size(min = 2, max = 100) String fullName,
        @NotBlank(message = "E-posta zorunludur.") @Email(message = "Geçerli bir e-posta adresi girin.") String email,
        @NotBlank(message = "Telefon zorunludur.")
        @Pattern(regexp = "^[0-9+()\\s-]{10,20}$", message = "Geçerli bir telefon numarası girin.") String phone,
        @NotBlank(message = "Adres zorunludur.") @Size(min = 10, max = 255, message = "Adres 10-255 karakter olmalıdır.") String address,
        @NotBlank(message = "Şehir zorunludur.") @Size(max = 60) String city,
        @NotBlank(message = "İlçe zorunludur.") @Size(max = 60) String district,
        @NotBlank(message = "Ödeme yöntemi seçilmelidir.")
        @Pattern(regexp = "DEMO_CARD|CASH_ON_DELIVERY", message = "Geçersiz ödeme yöntemi.") String paymentMethod
) {
}
