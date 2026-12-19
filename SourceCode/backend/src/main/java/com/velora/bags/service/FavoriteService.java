package com.velora.bags.service;

import com.velora.bags.dto.response.ProductResponse;
import com.velora.bags.entity.Favorite;
import com.velora.bags.entity.Product;
import com.velora.bags.mapper.ProductMapper;
import com.velora.bags.repository.FavoriteRepository;
import com.velora.bags.repository.UserRepository;
import com.velora.bags.security.CurrentUser;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class FavoriteService {

    private final FavoriteRepository favoriteRepository;
    private final UserRepository userRepository;
    private final ProductService productService;
    private final ProductMapper productMapper;
    private final CurrentUser currentUser;

    public FavoriteService(FavoriteRepository favoriteRepository, UserRepository userRepository,
                           ProductService productService, ProductMapper productMapper, CurrentUser currentUser) {
        this.favoriteRepository = favoriteRepository;
        this.userRepository = userRepository;
        this.productService = productService;
        this.productMapper = productMapper;
        this.currentUser = currentUser;
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> list() {
        return favoriteRepository.findByUserIdOrderByCreatedAtDesc(currentUser.id()).stream()
                .map(Favorite::getProduct)
                .filter(p -> p.isActive() && !p.isDeleted())
                .map(productMapper::toResponse)
                .toList();
    }

    @Transactional
    public void add(Long productId) {
        Long userId = currentUser.id();
        if (favoriteRepository.existsByUserIdAndProductId(userId, productId)) {
            return;   // idempotent: adding twice is not an error
        }
        Product product = productService.findVisible(productId);
        Favorite favorite = new Favorite();
        favorite.setUser(userRepository.getReferenceById(userId));
        favorite.setProduct(product);
        favoriteRepository.save(favorite);
    }

    @Transactional
    public void remove(Long productId) {
        favoriteRepository.findByUserIdAndProductId(currentUser.id(), productId)
                .ifPresent(favoriteRepository::delete);
    }
}
