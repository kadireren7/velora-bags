package com.velora.bags.service;

import com.velora.bags.dto.request.CartItemRequest;
import com.velora.bags.dto.response.CartItemResponse;
import com.velora.bags.dto.response.CartResponse;
import com.velora.bags.entity.Cart;
import com.velora.bags.entity.CartItem;
import com.velora.bags.entity.Product;
import com.velora.bags.entity.User;
import com.velora.bags.exception.InsufficientStockException;
import com.velora.bags.exception.ResourceNotFoundException;
import com.velora.bags.mapper.CartMapper;
import com.velora.bags.repository.CartItemRepository;
import com.velora.bags.repository.CartRepository;
import com.velora.bags.repository.UserRepository;
import com.velora.bags.security.CurrentUser;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class CartService {

    /** Orders at or above this subtotal ship for free. */
    public static final BigDecimal FREE_SHIPPING_THRESHOLD = new BigDecimal("1500.00");
    public static final BigDecimal SHIPPING_FEE = new BigDecimal("79.90");

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final UserRepository userRepository;
    private final ProductService productService;
    private final CartMapper cartMapper;
    private final CurrentUser currentUser;

    public CartService(CartRepository cartRepository, CartItemRepository cartItemRepository,
                       UserRepository userRepository, ProductService productService, CartMapper cartMapper,
                       CurrentUser currentUser) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.userRepository = userRepository;
        this.productService = productService;
        this.cartMapper = cartMapper;
        this.currentUser = currentUser;
    }

    @Transactional
    public CartResponse getCart() {
        return toResponse(getOrCreateCart(currentUser.id()));
    }

    @Transactional
    public CartResponse addItem(CartItemRequest request) {
        Cart cart = getOrCreateCart(currentUser.id());
        Product product = productService.findVisible(request.productId());
        CartItem item = cart.getItems().stream()
                .filter(i -> i.getProduct().getId().equals(product.getId()))
                .findFirst()
                .orElse(null);
        int newQuantity = request.quantity() + (item == null ? 0 : item.getQuantity());
        checkStock(product, newQuantity);
        if (item == null) {
            item = new CartItem();
            item.setCart(cart);
            item.setProduct(product);
            cart.getItems().add(item);
        }
        item.setQuantity(newQuantity);
        return toResponse(cartRepository.save(cart));
    }

    @Transactional
    public CartResponse updateItem(Long itemId, int quantity) {
        CartItem item = findOwnItem(itemId);
        checkStock(item.getProduct(), quantity);
        item.setQuantity(quantity);
        return toResponse(item.getCart());
    }

    @Transactional
    public CartResponse removeItem(Long itemId) {
        CartItem item = findOwnItem(itemId);
        Cart cart = item.getCart();
        cart.getItems().remove(item);    // orphanRemoval deletes the row
        return toResponse(cart);
    }

    /** Called by OrderService (inside its transaction) after the order is saved. */
    public void clear(Cart cart) {
        cart.getItems().clear();
    }

    public Cart getOrCreateCart(Long userId) {
        return cartRepository.findByUserId(userId).orElseGet(() -> {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new ResourceNotFoundException("Kullanıcı bulunamadı."));
            Cart cart = new Cart();
            cart.setUser(user);
            return cartRepository.save(cart);
        });
    }

    public static BigDecimal shippingFor(BigDecimal subtotal) {
        if (subtotal.signum() == 0 || subtotal.compareTo(FREE_SHIPPING_THRESHOLD) >= 0) {
            return new BigDecimal("0.00");
        }
        return SHIPPING_FEE;
    }

    private CartItem findOwnItem(Long itemId) {
        // The query includes the user id, so users can only change their own cart items.
        return cartItemRepository.findByIdAndCartUserId(itemId, currentUser.id())
                .orElseThrow(() -> new ResourceNotFoundException("Sepet ürünü bulunamadı."));
    }

    private void checkStock(Product product, int quantity) {
        if (!product.isPurchasable()) {
            throw new InsufficientStockException(product.getName() + " şu anda stokta yok.");
        }
        if (quantity > product.getStock()) {
            throw new InsufficientStockException(product.getName() + " için en fazla " + product.getStock()
                    + " adet ekleyebilirsiniz.");
        }
    }

    private CartResponse toResponse(Cart cart) {
        List<CartItemResponse> items = cart.getItems().stream().map(cartMapper::toItemResponse).toList();
        BigDecimal subtotal = items.stream().map(CartItemResponse::lineTotal)
                .reduce(new BigDecimal("0.00"), BigDecimal::add);
        BigDecimal shipping = shippingFor(subtotal);
        int totalQuantity = items.stream().mapToInt(CartItemResponse::quantity).sum();
        return new CartResponse(items, totalQuantity, subtotal, shipping, subtotal.add(shipping),
                FREE_SHIPPING_THRESHOLD);
    }
}
