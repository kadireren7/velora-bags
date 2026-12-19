package com.velora.bags.controller;

import com.velora.bags.dto.request.AnswerRequest;
import com.velora.bags.dto.request.OrderStatusRequest;
import com.velora.bags.dto.request.ProductRequest;
import com.velora.bags.dto.request.ProductStatusRequest;
import com.velora.bags.dto.request.StockUpdateRequest;
import com.velora.bags.dto.response.AdminUserResponse;
import com.velora.bags.dto.response.DashboardResponse;
import com.velora.bags.dto.response.OrderResponse;
import com.velora.bags.dto.response.PageResponse;
import com.velora.bags.dto.response.ProductResponse;
import com.velora.bags.dto.response.QuestionResponse;
import com.velora.bags.dto.response.UploadResponse;
import com.velora.bags.entity.OrderStatus;
import com.velora.bags.entity.QuestionStatus;
import com.velora.bags.service.DashboardService;
import com.velora.bags.service.FileStorageService;
import com.velora.bags.service.OrderService;
import com.velora.bags.service.ProductService;
import com.velora.bags.service.QuestionService;
import com.velora.bags.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.List;

/**
 * Admin panel API. Protected twice:
 * 1) SecurityConfig: /api/admin/** requires ROLE_ADMIN
 * 2) @PreAuthorize on the class (method security)
 */
@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final DashboardService dashboardService;
    private final ProductService productService;
    private final QuestionService questionService;
    private final OrderService orderService;
    private final UserService userService;
    private final FileStorageService fileStorageService;

    public AdminController(DashboardService dashboardService, ProductService productService,
                           QuestionService questionService, OrderService orderService, UserService userService,
                           FileStorageService fileStorageService) {
        this.dashboardService = dashboardService;
        this.productService = productService;
        this.questionService = questionService;
        this.orderService = orderService;
        this.userService = userService;
        this.fileStorageService = fileStorageService;
    }

    @GetMapping("/dashboard")
    public DashboardResponse dashboard() {
        return dashboardService.getDashboard();
    }

    // ---------------------------------------------------------------- products & stock

    @GetMapping("/products")
    public PageResponse<ProductResponse> products(@RequestParam(required = false) String search,
                                                  @RequestParam(required = false) String category,
                                                  @RequestParam(required = false) Boolean active,
                                                  @RequestParam(required = false) Boolean inStock,
                                                  @RequestParam(required = false) BigDecimal maxPrice,
                                                  @RequestParam(defaultValue = "newest") String sort,
                                                  @RequestParam(defaultValue = "0") int page,
                                                  @RequestParam(defaultValue = "20") int size) {
        return productService.searchAdmin(new ProductService.ProductFilter(search, category, null, maxPrice,
                inStock, null, null, active, sort, page, size));
    }

    @GetMapping("/products/{id}")
    public ProductResponse product(@PathVariable Long id) {
        return productService.getForAdmin(id);
    }

    @PostMapping("/products")
    public ResponseEntity<ProductResponse> create(@Valid @RequestBody ProductRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.create(request));
    }

    @PutMapping("/products/{id}")
    public ProductResponse update(@PathVariable Long id, @Valid @RequestBody ProductRequest request) {
        return productService.update(id, request);
    }

    @PatchMapping("/products/{id}/status")
    public ProductResponse setStatus(@PathVariable Long id, @Valid @RequestBody ProductStatusRequest request) {
        return productService.setActive(id, request.active());
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        productService.softDelete(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/products/{id}/stock")
    public ProductResponse updateStock(@PathVariable Long id, @Valid @RequestBody StockUpdateRequest request) {
        return productService.updateStock(id, request);
    }

    @PostMapping("/uploads")
    public ResponseEntity<UploadResponse> upload(@RequestPart("file") MultipartFile file) {
        return ResponseEntity.status(HttpStatus.CREATED).body(new UploadResponse(fileStorageService.storeImage(file)));
    }

    // ---------------------------------------------------------------- questions

    @GetMapping("/questions")
    public List<QuestionResponse> questions(@RequestParam(required = false) QuestionStatus status) {
        return questionService.listForAdmin(status);
    }

    @PatchMapping("/questions/{id}/answer")
    public QuestionResponse answer(@PathVariable Long id, @Valid @RequestBody AnswerRequest request) {
        return questionService.answer(id, request);
    }

    // ---------------------------------------------------------------- orders & users

    @GetMapping("/orders")
    public PageResponse<OrderResponse> orders(@RequestParam(required = false) OrderStatus status,
                                              @RequestParam(defaultValue = "0") int page,
                                              @RequestParam(defaultValue = "20") int size) {
        return orderService.listAll(status, page, size);
    }

    @PatchMapping("/orders/{id}/status")
    public OrderResponse updateOrderStatus(@PathVariable Long id, @Valid @RequestBody OrderStatusRequest request) {
        return orderService.updateStatus(id, request.status());
    }

    @GetMapping("/users")
    public List<AdminUserResponse> users() {
        return userService.listUsers();
    }
}
