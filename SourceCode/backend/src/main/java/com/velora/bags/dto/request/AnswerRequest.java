package com.velora.bags.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AnswerRequest(
        @NotBlank(message = "Cevap boş olamaz.")
        @Size(min = 2, max = 2000, message = "Cevap 2-2000 karakter olmalıdır.")
        String answer
) {
}
