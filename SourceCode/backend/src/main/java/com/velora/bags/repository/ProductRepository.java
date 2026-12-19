package com.velora.bags.repository;

import com.velora.bags.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {

    boolean existsBySlug(String slug);

    long countByDeletedFalse();

    List<Product> findTop10ByDeletedFalseAndStockLessThanEqualOrderByStockAsc(int threshold);

    List<Product> findTop4ByCategoryIdAndIdNotAndActiveTrueAndDeletedFalseOrderByCreatedAtDesc(Long categoryId, Long id);

    /**
     * Atomic stock decrease. The WHERE clause "stock >= :quantity" means the
     * row is only updated when enough stock exists, so two simultaneous orders
     * can never push the stock below zero. Returns the number of updated rows.
     */
    @Modifying
    @Query("UPDATE Product p SET p.stock = p.stock - :quantity "
            + "WHERE p.id = :id AND p.stock >= :quantity AND p.active = true AND p.deleted = false")
    int decreaseStock(@Param("id") Long id, @Param("quantity") int quantity);

    @Modifying
    @Query("UPDATE Product p SET p.stock = p.stock + :quantity WHERE p.id = :id")
    int increaseStock(@Param("id") Long id, @Param("quantity") int quantity);
}
