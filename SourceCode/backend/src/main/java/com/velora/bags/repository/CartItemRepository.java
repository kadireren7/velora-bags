package com.velora.bags.repository;

import com.velora.bags.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {

    /** Finds a cart item only if it belongs to the given user (ownership check). */
    Optional<CartItem> findByIdAndCartUserId(Long id, Long userId);
}
