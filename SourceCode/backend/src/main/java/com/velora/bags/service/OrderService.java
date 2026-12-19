package com.velora.bags.service;

import com.velora.bags.dto.request.CheckoutRequest;
import com.velora.bags.dto.response.OrderResponse;
import com.velora.bags.dto.response.PageResponse;
import com.velora.bags.entity.Cart;
import com.velora.bags.entity.CartItem;
import com.velora.bags.entity.Order;
import com.velora.bags.entity.OrderItem;
import com.velora.bags.entity.OrderStatus;
import com.velora.bags.entity.Product;
import com.velora.bags.exception.InsufficientStockException;
import com.velora.bags.exception.InvalidRequestException;
import com.velora.bags.exception.ResourceNotFoundException;
import com.velora.bags.mapper.OrderMapper;
import com.velora.bags.repository.OrderRepository;
import com.velora.bags.repository.ProductRepository;
import com.velora.bags.security.CurrentUser;
import com.velora.bags.security.UserPrincipal;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class OrderService {

    private static final String CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final CartService cartService;
    private final OrderMapper orderMapper;
    private final CurrentUser currentUser;

    public OrderService(OrderRepository orderRepository, ProductRepository productRepository, CartService cartService,
                        OrderMapper orderMapper, CurrentUser currentUser) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.cartService = cartService;
        this.orderMapper = orderMapper;
        this.currentUser = currentUser;
    }

    /**
     * Creates an order from the user's cart.
     * Everything runs in ONE database transaction: if any step fails
     * (for example not enough stock), every change is rolled back.
     */
    @Transactional
    public OrderResponse placeOrder(CheckoutRequest request) {
        // 1. the user must be authenticated (CurrentUser throws 401 otherwise)
        Long userId = currentUser.id();
        Cart cart = cartService.getOrCreateCart(userId);

        // 2. check the cart
        if (cart.getItems().isEmpty()) {
            throw new InvalidRequestException("Sepetiniz boş.");
        }

        Order order = new Order();
        order.setUser(cart.getUser());
        order.setOrderNumber(generateOrderNumber());          // 8. order number
        order.setStatus(OrderStatus.PENDING);
        order.setFullName(request.fullName().trim());
        order.setEmail(request.email().trim());
        order.setPhone(request.phone().trim());
        order.setAddress(request.address().trim());
        order.setCity(request.city().trim());
        order.setDistrict(request.district().trim());
        order.setPaymentMethod(request.paymentMethod());

        BigDecimal subtotal = BigDecimal.ZERO;
        for (CartItem cartItem : cart.getItems()) {
            Product product = cartItem.getProduct();
            int quantity = cartItem.getQuantity();

            // 4 + 6. real stock check and stock decrease in ONE atomic SQL update
            int updated = productRepository.decreaseStock(product.getId(), quantity);
            if (updated == 0) {
                throw new InsufficientStockException(product.getName() + " için yeterli stok yok. "
                        + "Lütfen sepetinizi güncelleyin.");
            }

            // 3. the price is taken from the DATABASE, never from the client
            BigDecimal unitPrice = product.getPrice();
            BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(quantity));

            // 5. OrderItem with a snapshot of name / image / price
            OrderItem item = new OrderItem();
            item.setProduct(product);
            item.setProductName(product.getName());
            item.setProductImageUrl(product.getMainImageUrl());
            item.setUnitPrice(unitPrice);
            item.setQuantity(quantity);
            item.setLineTotal(lineTotal);
            order.addItem(item);
            subtotal = subtotal.add(lineTotal);
        }

        BigDecimal shipping = CartService.shippingFor(subtotal);
        order.setSubtotal(subtotal);
        order.setShippingFee(shipping);
        order.setTotal(subtotal.add(shipping));
        Order saved = orderRepository.save(order);

        // 7. empty the cart (same transaction)
        cartService.clear(cart);
        return orderMapper.toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> myOrders() {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(currentUser.id()).stream()
                .map(orderMapper::toResponse).toList();
    }

    /** A normal user can only read their own order; an admin can read any order. */
    @Transactional(readOnly = true)
    public OrderResponse getOrder(Long id) {
        UserPrincipal user = currentUser.get();
        Order order = user.isAdmin()
                ? orderRepository.findById(id).orElse(null)
                : orderRepository.findByIdAndUserId(id, user.id()).orElse(null);
        if (order == null) {
            // 404 instead of 403, so a user cannot even find out that another user's order exists.
            throw new ResourceNotFoundException("Sipariş bulunamadı.");
        }
        return orderMapper.toResponse(order);
    }

    // ------------------------------------------------------------------ admin

    @Transactional(readOnly = true)
    public PageResponse<OrderResponse> listAll(OrderStatus status, int page, int size) {
        var pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100));
        var result = status == null
                ? orderRepository.findAllByOrderByCreatedAtDesc(pageable)
                : orderRepository.findByStatusOrderByCreatedAtDesc(status, pageable);
        return PageResponse.from(result, orderMapper::toResponse);
    }

    @Transactional
    public OrderResponse updateStatus(Long id, OrderStatus newStatus) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sipariş bulunamadı."));
        if (order.getStatus() == OrderStatus.CANCELLED) {
            throw new InvalidRequestException("İptal edilmiş bir siparişin durumu değiştirilemez.");
        }
        if (newStatus == OrderStatus.CANCELLED) {
            // cancelled orders give their items back to stock
            order.getItems().forEach(i -> productRepository.increaseStock(i.getProduct().getId(), i.getQuantity()));
        }
        order.setStatus(newStatus);
        return orderMapper.toResponse(order);
    }

    private String generateOrderNumber() {
        String date = LocalDate.now(ZoneId.of("Europe/Istanbul")).format(DateTimeFormatter.BASIC_ISO_DATE);
        String number;
        do {
            StringBuilder code = new StringBuilder();
            for (int i = 0; i < 6; i++) {
                code.append(CODE_CHARS.charAt(RANDOM.nextInt(CODE_CHARS.length())));
            }
            number = "VB-" + date + "-" + code;
        } while (orderRepository.existsByOrderNumber(number));
        return number;
    }
}
