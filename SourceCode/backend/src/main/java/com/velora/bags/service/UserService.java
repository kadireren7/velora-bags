package com.velora.bags.service;

import com.velora.bags.dto.request.UpdateProfileRequest;
import com.velora.bags.dto.response.AdminUserResponse;
import com.velora.bags.dto.response.UserResponse;
import com.velora.bags.entity.User;
import com.velora.bags.exception.ResourceNotFoundException;
import com.velora.bags.mapper.UserMapper;
import com.velora.bags.repository.OrderRepository;
import com.velora.bags.repository.UserRepository;
import com.velora.bags.security.CurrentUser;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final UserMapper userMapper;
    private final CurrentUser currentUser;

    public UserService(UserRepository userRepository, OrderRepository orderRepository, UserMapper userMapper,
                       CurrentUser currentUser) {
        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
        this.userMapper = userMapper;
        this.currentUser = currentUser;
    }

    /** Updates only the logged-in user's own profile (the id comes from the token). */
    @Transactional
    public UserResponse updateProfile(UpdateProfileRequest request) {
        User user = userRepository.findById(currentUser.id())
                .orElseThrow(() -> new ResourceNotFoundException("Kullanıcı bulunamadı."));
        user.setFullName(request.fullName().trim());
        user.setPhone(trimToNull(request.phone()));
        user.setAddress(trimToNull(request.address()));
        user.setCity(trimToNull(request.city()));
        user.setDistrict(trimToNull(request.district()));
        return userMapper.toResponse(user);
    }

    @Transactional(readOnly = true)
    public List<AdminUserResponse> listUsers() {
        return userRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(u -> userMapper.toAdminResponse(u, orderRepository.countByUserId(u.getId())))
                .toList();
    }

    private static String trimToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
