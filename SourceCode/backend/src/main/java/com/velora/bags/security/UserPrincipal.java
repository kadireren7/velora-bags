package com.velora.bags.security;

import com.velora.bags.entity.Role;

/** The logged-in user stored in the SecurityContext for the current request. */
public record UserPrincipal(Long id, String email, Role role) {

    public boolean isAdmin() {
        return role == Role.ADMIN;
    }
}
