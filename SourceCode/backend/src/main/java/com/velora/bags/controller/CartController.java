package com.velora.bags.controller;

import com.velora.bags.dto.request.CartItemRequest;
import com.velora.bags.dto.request.UpdateCartItemRequest;
import com.velora.bags.dto.response.CartResponse;
import com.velora.bags.dto.response.ProductResponse;
import com.velora.bags.service.CartService;
import com.velora.bags.service.FavoriteService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Cart and favorites of the logged-in user. */
@RestController
@RequestMapping("/api")
public class CartController {

    private final CartService cartService;
    private final FavoriteService favoriteService;

    public CartController(CartService cartService, FavoriteService favoriteService) {
        this.cartService = cartService;
        this.favoriteService = favoriteService;
    }

    @GetMapping("/cart")
    public CartResponse cart() {
        return cartService.getCart();
    }

    @PostMapping("/cart/items")
    public CartResponse addItem(@Valid @RequestBody CartItemRequest request) {
        return cartService.addItem(request);
    }

    @PutMapping("/cart/items/{id}")
    public CartResponse updateItem(@PathVariable Long id, @Valid @RequestBody UpdateCartItemRequest request) {
        return cartService.updateItem(id, request.quantity());
    }

    @DeleteMapping("/cart/items/{id}")
    public CartResponse removeItem(@PathVariable Long id) {
        return cartService.removeItem(id);
    }

    @GetMapping("/favorites")
    public List<ProductResponse> favorites() {
        return favoriteService.list();
    }

    @PostMapping("/favorites/{productId}")
    public ResponseEntity<Void> addFavorite(@PathVariable Long productId) {
        favoriteService.add(productId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/favorites/{productId}")
    public ResponseEntity<Void> removeFavorite(@PathVariable Long productId) {
        favoriteService.remove(productId);
        return ResponseEntity.noContent().build();
    }
}
