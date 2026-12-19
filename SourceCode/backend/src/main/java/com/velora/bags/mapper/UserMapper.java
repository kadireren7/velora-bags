package com.velora.bags.mapper;

import com.velora.bags.dto.response.AdminUserResponse;
import com.velora.bags.dto.response.UserResponse;
import com.velora.bags.entity.User;
import org.springframework.stereotype.Component;

/** Converts User entities into DTOs so the entity (and password hash) never leaves the server. */
@Component
public class UserMapper {

    public UserResponse toResponse(User user) {
        return new UserResponse(user.getId(), user.getFullName(), user.getEmail(), user.getPhone(),
                user.getAddress(), user.getCity(), user.getDistrict(), user.getRole().name(), user.getCreatedAt());
    }

    public AdminUserResponse toAdminResponse(User user, long orderCount) {
        return new AdminUserResponse(user.getId(), user.getFullName(), user.getEmail(), user.getPhone(),
                user.getCity(), user.getRole().name(), user.isEnabled(), orderCount, user.getCreatedAt());
    }
}
