package com.velora.bags.mapper;

import com.velora.bags.dto.response.QuestionResponse;
import com.velora.bags.entity.ProductQuestion;
import org.springframework.stereotype.Component;

@Component
public class QuestionMapper {

    /**
     * @param includeEmail only admins see the e-mail address of the customer.
     * @param currentUserId used to mark the caller's own questions.
     */
    public QuestionResponse toResponse(ProductQuestion q, boolean includeEmail, Long currentUserId) {
        return new QuestionResponse(
                q.getId(),
                q.getProduct().getId(),
                q.getProduct().getName(),
                q.getProduct().getMainImageUrl(),
                q.getUser().getId(),
                includeEmail ? q.getUser().getFullName() : maskName(q.getUser().getFullName()),
                includeEmail ? q.getUser().getEmail() : null,
                q.getQuestion(),
                q.getAnswer(),
                q.getStatus().name(),
                q.getAnsweredBy() != null ? "VELORA BAGS" : null,
                q.getCreatedAt(),
                q.getAnsweredAt(),
                currentUserId != null && currentUserId.equals(q.getUser().getId()));
    }

    /** "Ayşe Yılmaz" -> "Ayşe Y." to protect customer privacy on public pages. */
    private String maskName(String fullName) {
        String[] parts = fullName.trim().split("\\s+");
        if (parts.length == 1) {
            return parts[0];
        }
        return parts[0] + " " + parts[parts.length - 1].charAt(0) + ".";
    }
}
