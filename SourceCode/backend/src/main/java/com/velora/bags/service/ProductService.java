package com.velora.bags.service;

import com.velora.bags.dto.request.ProductRequest;
import com.velora.bags.dto.request.StockUpdateRequest;
import com.velora.bags.dto.response.PageResponse;
import com.velora.bags.dto.response.ProductResponse;
import com.velora.bags.entity.Category;
import com.velora.bags.entity.Product;
import com.velora.bags.exception.InvalidRequestException;
import com.velora.bags.exception.ResourceNotFoundException;
import com.velora.bags.mapper.ProductMapper;
import com.velora.bags.repository.CategoryRepository;
import com.velora.bags.repository.ProductRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class ProductService {

    public static final int LOW_STOCK_THRESHOLD = 5;

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ProductMapper productMapper;

    public ProductService(ProductRepository productRepository, CategoryRepository categoryRepository,
                          ProductMapper productMapper) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.productMapper = productMapper;
    }

    /** Filters accepted by the store page and by the admin product list. */
    public record ProductFilter(String search, String category, BigDecimal minPrice, BigDecimal maxPrice,
                                Boolean inStock, Boolean newSeason, Boolean bestSeller, Boolean active,
                                String sort, int page, int size) {
    }

    // ------------------------------------------------------------------ store (public)

    @Transactional(readOnly = true)
    public PageResponse<ProductResponse> searchStore(ProductFilter filter) {
        return search(filter, true);
    }

    @Transactional(readOnly = true)
    public ProductResponse getVisibleProduct(Long id) {
        return productMapper.toResponse(findVisible(id));
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> similarProducts(Long id) {
        Product product = findVisible(id);
        return productRepository
                .findTop4ByCategoryIdAndIdNotAndActiveTrueAndDeletedFalseOrderByCreatedAtDesc(product.getCategory().getId(), id)
                .stream().map(productMapper::toResponse).toList();
    }

    /** A product is visible in the store only if it is active and not soft-deleted. */
    public Product findVisible(Long id) {
        return productRepository.findById(id)
                .filter(p -> p.isActive() && !p.isDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("Ürün bulunamadı."));
    }

    // ------------------------------------------------------------------ admin

    @Transactional(readOnly = true)
    public PageResponse<ProductResponse> searchAdmin(ProductFilter filter) {
        return search(filter, false);
    }

    @Transactional(readOnly = true)
    public ProductResponse getForAdmin(Long id) {
        return productMapper.toResponse(findNotDeleted(id));
    }

    @Transactional
    public ProductResponse create(ProductRequest request) {
        Product product = new Product();
        product.setSlug(uniqueSlug(request.name()));
        apply(product, request);
        return productMapper.toResponse(productRepository.save(product));
    }

    @Transactional
    public ProductResponse update(Long id, ProductRequest request) {
        Product product = findNotDeleted(id);
        apply(product, request);
        return productMapper.toResponse(productRepository.save(product));
    }

    @Transactional
    public ProductResponse setActive(Long id, boolean active) {
        Product product = findNotDeleted(id);
        product.setActive(active);
        return productMapper.toResponse(product);
    }

    /** Soft delete: hides the product everywhere but keeps the row, so past orders stay valid. */
    @Transactional
    public void softDelete(Long id) {
        Product product = findNotDeleted(id);
        product.setDeleted(true);
        product.setActive(false);
    }

    @Transactional
    public ProductResponse updateStock(Long id, StockUpdateRequest request) {
        Product product = findNotDeleted(id);
        int newStock = switch (request.operation()) {
            case "INCREASE" -> product.getStock() + request.amount();
            case "DECREASE" -> product.getStock() - request.amount();
            case "SET" -> request.amount();
            default -> throw new InvalidRequestException("Geçersiz stok işlemi.");
        };
        if (newStock < 0) {
            throw new InvalidRequestException("Stok negatif olamaz. Mevcut stok: " + product.getStock());
        }
        product.setStock(newStock);
        return productMapper.toResponse(product);
    }

    // ------------------------------------------------------------------ helpers

    private PageResponse<ProductResponse> search(ProductFilter f, boolean storeOnly) {
        Sort sort = switch (f.sort() == null ? "newest" : f.sort()) {
            case "price_asc" -> Sort.by("price").ascending();
            case "price_desc" -> Sort.by("price").descending();
            case "name" -> Sort.by("name").ascending();
            case "stock" -> Sort.by("stock").ascending();
            default -> Sort.by("createdAt").descending().and(Sort.by("id").descending());
        };
        int size = Math.min(Math.max(f.size(), 1), 48);
        var pageable = PageRequest.of(Math.max(f.page(), 0), size, sort);
        return PageResponse.from(productRepository.findAll(buildSpec(f, storeOnly), pageable), productMapper::toResponse);
    }

    /** Builds the SQL WHERE clause from the selected filters (JPA Criteria API). */
    private Specification<Product> buildSpec(ProductFilter f, boolean storeOnly) {
        return (root, query, cb) -> {
            List<Predicate> p = new ArrayList<>();
            p.add(cb.isFalse(root.get("deleted")));
            if (storeOnly) {
                p.add(cb.isTrue(root.get("active")));
            } else if (f.active() != null) {
                p.add(cb.equal(root.get("active"), f.active()));
            }
            if (f.search() != null && !f.search().isBlank()) {
                p.add(cb.like(cb.lower(root.get("name")), "%" + f.search().trim().toLowerCase(Locale.ROOT) + "%"));
            }
            if (f.category() != null && !f.category().isBlank()) {
                p.add(cb.equal(root.get("category").get("slug"), f.category()));
            }
            if (f.minPrice() != null) {
                p.add(cb.greaterThanOrEqualTo(root.get("price"), f.minPrice()));
            }
            if (f.maxPrice() != null) {
                p.add(cb.lessThanOrEqualTo(root.get("price"), f.maxPrice()));
            }
            if (Boolean.TRUE.equals(f.inStock())) {
                p.add(cb.greaterThan(root.get("stock"), 0));
            } else if (Boolean.FALSE.equals(f.inStock())) {
                p.add(cb.equal(root.get("stock"), 0));
            }
            if (Boolean.TRUE.equals(f.newSeason())) {
                p.add(cb.isTrue(root.get("newSeason")));
            }
            if (Boolean.TRUE.equals(f.bestSeller())) {
                p.add(cb.isTrue(root.get("bestSeller")));
            }
            return cb.and(p.toArray(new Predicate[0]));
        };
    }

    private Product findNotDeleted(Long id) {
        return productRepository.findById(id)
                .filter(p -> !p.isDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("Ürün bulunamadı."));
    }

    private void apply(Product product, ProductRequest r) {
        if (r.compareAtPrice() != null && r.compareAtPrice().compareTo(r.price()) < 0) {
            throw new InvalidRequestException("İndirim öncesi fiyat, satış fiyatından düşük olamaz.");
        }
        for (String url : r.imageUrls()) {
            // only images stored by this application are accepted
            if (!url.matches("^/(uploads|images/products)/[A-Za-z0-9._-]+$")) {
                throw new InvalidRequestException("Geçersiz görsel adresi.");
            }
        }
        Category category = categoryRepository.findById(r.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Kategori bulunamadı."));
        product.setName(r.name().trim());
        product.setDescription(r.description().trim());
        product.setCategory(category);
        product.setPrice(r.price());
        product.setCompareAtPrice(r.compareAtPrice());
        product.setStock(r.stock());
        product.setColor(trimToNull(r.color()));
        product.setMaterial(trimToNull(r.material()));
        product.setDimensions(trimToNull(r.dimensions()));
        product.setNewSeason(Boolean.TRUE.equals(r.newSeason()));
        product.setBestSeller(Boolean.TRUE.equals(r.bestSeller()));
        product.setActive(r.active() == null || r.active());   // new products are active unless told otherwise
        product.replaceImages(r.imageUrls());
    }

    /** "Luna Mini Bağ" -> "luna-mini-bag" (unique). */
    public String uniqueSlug(String name) {
        String base = Normalizer.normalize(name.toLowerCase(Locale.forLanguageTag("tr")).replace("ı", "i"), Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
        if (base.isEmpty()) {
            base = "urun";
        }
        String slug = base;
        int counter = 2;
        while (productRepository.existsBySlug(slug)) {
            slug = base + "-" + counter++;
        }
        return slug;
    }

    private static String trimToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
