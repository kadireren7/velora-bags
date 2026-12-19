package com.velora.bags.controller;

import com.velora.bags.dto.request.QuestionRequest;
import com.velora.bags.dto.response.CategoryResponse;
import com.velora.bags.dto.response.PageResponse;
import com.velora.bags.dto.response.ProductResponse;
import com.velora.bags.dto.response.QuestionResponse;
import com.velora.bags.service.CategoryService;
import com.velora.bags.service.ProductService;
import com.velora.bags.service.QuestionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;

/** Public store endpoints: products, categories and product questions. */
@RestController
@RequestMapping("/api")
public class ProductController {

    private final ProductService productService;
    private final CategoryService categoryService;
    private final QuestionService questionService;

    public ProductController(ProductService productService, CategoryService categoryService,
                             QuestionService questionService) {
        this.productService = productService;
        this.categoryService = categoryService;
        this.questionService = questionService;
    }

    @GetMapping("/products")
    public PageResponse<ProductResponse> list(@RequestParam(required = false) String search,
                                              @RequestParam(required = false) String category,
                                              @RequestParam(required = false) BigDecimal minPrice,
                                              @RequestParam(required = false) BigDecimal maxPrice,
                                              @RequestParam(required = false) Boolean inStock,
                                              @RequestParam(required = false) Boolean newSeason,
                                              @RequestParam(required = false) Boolean bestSeller,
                                              @RequestParam(defaultValue = "newest") String sort,
                                              @RequestParam(defaultValue = "0") int page,
                                              @RequestParam(defaultValue = "12") int size) {
        return productService.searchStore(new ProductService.ProductFilter(search, category, minPrice, maxPrice,
                inStock, newSeason, bestSeller, null, sort, page, size));
    }

    @GetMapping("/products/{id}")
    public ProductResponse get(@PathVariable Long id) {
        return productService.getVisibleProduct(id);
    }

    @GetMapping("/products/{id}/similar")
    public List<ProductResponse> similar(@PathVariable Long id) {
        return productService.similarProducts(id);
    }

    @GetMapping("/categories")
    public List<CategoryResponse> categories() {
        return categoryService.listCategories();
    }

    @GetMapping("/products/{id}/questions")
    public List<QuestionResponse> questions(@PathVariable Long id) {
        return questionService.listForProduct(id);
    }

    /** Requires login (SecurityConfig: POST is not in the public list). */
    @PostMapping("/products/{id}/questions")
    public ResponseEntity<QuestionResponse> ask(@PathVariable Long id, @Valid @RequestBody QuestionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(questionService.ask(id, request));
    }

    @GetMapping("/questions/me")
    public List<QuestionResponse> myQuestions() {
        return questionService.myQuestions();
    }
}
