package com.velora.bags.repository;

import com.velora.bags.entity.ProductQuestion;
import com.velora.bags.entity.QuestionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProductQuestionRepository extends JpaRepository<ProductQuestion, Long> {

    /** Public view: answered questions + (optionally) the current user's own pending ones. */
    @Query("SELECT q FROM ProductQuestion q WHERE q.product.id = :productId "
            + "AND (q.status = com.velora.bags.entity.QuestionStatus.ANSWERED OR q.user.id = :userId) "
            + "ORDER BY q.createdAt DESC")
    List<ProductQuestion> findVisibleForProduct(@Param("productId") Long productId, @Param("userId") Long userId);

    List<ProductQuestion> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<ProductQuestion> findAllByOrderByCreatedAtDesc();

    List<ProductQuestion> findByStatusOrderByCreatedAtDesc(QuestionStatus status);

    long countByStatus(QuestionStatus status);
}
