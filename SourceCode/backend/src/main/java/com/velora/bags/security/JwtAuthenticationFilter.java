package com.velora.bags.security;

import com.velora.bags.repository.UserRepository;
import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

/**
 * Runs once for every request. If the request has "Authorization: Bearer <token>"
 * and the token is valid, the user is put into the SecurityContext.
 * Otherwise the request continues as anonymous and Spring Security decides
 * (401 for protected endpoints).
 */
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final TokenBlacklistService blacklist;
    private final UserRepository userRepository;

    public JwtAuthenticationFilter(JwtService jwtService, TokenBlacklistService blacklist, UserRepository userRepository) {
        this.jwtService = jwtService;
        this.blacklist = blacklist;
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7);
            jwtService.parse(token)
                    .filter(claims -> !blacklist.isRevoked(claims.getId()))
                    .ifPresent(claims -> authenticate(claims, request));
        }
        chain.doFilter(request, response);
    }

    private void authenticate(Claims claims, HttpServletRequest request) {
        Long userId = Long.valueOf(claims.getSubject());
        // Role is read from the database, so a changed/disabled account takes effect immediately.
        userRepository.findById(userId).filter(u -> u.isEnabled()).ifPresent(user -> {
            UserPrincipal principal = new UserPrincipal(user.getId(), user.getEmail(), user.getRole());
            var authorities = List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole().name()));
            var authentication = new UsernamePasswordAuthenticationToken(principal, null, authorities);
            authentication.setDetails(claims);
            SecurityContextHolder.getContext().setAuthentication(authentication);
            request.setAttribute("jwtClaims", claims);
        });
    }
}
