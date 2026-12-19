package com.velora.bags.security;

import com.velora.bags.exception.UnauthorizedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

/** Helper used by services to know WHO is calling - never trust a user id sent by the client. */
@Component
public class CurrentUser {

    public UserPrincipal get() {
        UserPrincipal principal = getOrNull();
        if (principal == null) {
            throw new UnauthorizedException("Bu işlem için giriş yapmalısınız.");
        }
        return principal;
    }

    public UserPrincipal getOrNull() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof UserPrincipal principal) {
            return principal;
        }
        return null;
    }

    public Long id() {
        return get().id();
    }
}
