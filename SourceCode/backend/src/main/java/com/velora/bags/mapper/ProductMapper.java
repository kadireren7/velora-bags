package com.velora.bags.mapper;

import com.velora.bags.dto.response.CategoryResponse;
import com.velora.bags.dto.response.ProductResponse;
import com.velora.bags.entity.Category;
import com.velora.bags.entity.Product;
import com.velora.bags.entity.ProductImage;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Component
public class ProductMapper {

    public CategoryResponse toCategoryResponse(Category category) {
        return new CategoryResponse(category.getId(), category.getName(), category.getSlug(),
                category.getDescription(), category.getImageUrl());
    }

    public ProductResponse toResponse(Product p) {
        return new ProductResponse(
                p.getId(), p.getName(), p.getSlug(), p.getDescription(),
                toCategoryResponse(p.getCategory()),
                p.getPrice(), p.getCompareAtPrice(), discountPercent(p),
                p.getStock(), p.getStock() > 0,
                p.getColor(), p.getMaterial(), p.getDimensions(),
                p.isNewSeason(), p.isBestSeller(), p.isActive(),
                p.getImages().stream().map(ProductImage::getUrl).toList(),
                p.getCreatedAt());
    }

    /** Real discount: (oldPrice - price) / oldPrice * 100, only when an old price exists. */
    private Integer discountPercent(Product p) {
        BigDecimal old = p.getCompareAtPrice();
        if (old == null || old.compareTo(p.getPrice()) <= 0) {
            return null;
        }
        return old.subtract(p.getPrice())
                .multiply(BigDecimal.valueOf(100))
                .divide(old, 0, RoundingMode.HALF_UP)
                .intValue();
    }
}
