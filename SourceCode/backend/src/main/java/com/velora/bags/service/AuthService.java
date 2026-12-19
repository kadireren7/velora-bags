package com.velora.bags.service;

import com.velora.bags.dto.request.LoginRequest;
import com.velora.bags.dto.request.RegisterRequest;
import com.velora.bags.dto.response.AuthResponse;
import com.velora.bags.dto.response.UserResponse;
import com.velora.bags.entity.Role;
import com.velora.bags.entity.User;
import com.velora.bags.exception.DuplicateEmailException;
import com.velora.bags.exception.ResourceNotFoundException;
import com.velora.bags.exception.UnauthorizedException;
import com.velora.bags.mapper.UserMapper;
import com.velora.bags.repository.UserRepository;
import com.velora.bags.security.CurrentUser;
import com.velora.bags.security.JwtService;
import com.velora.bags.security.TokenBlacklistService;
import io.jsonwebtoken.Claims;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

/** Registration, login, logout and "who am I". */
@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final TokenBlacklistService blacklist;
    private final UserMapper userMapper;
    private final CurrentUser currentUser;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService,
                       TokenBlacklistService blacklist, UserMapper userMapper, CurrentUser currentUser) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.blacklist = blacklist;
        this.userMapper = userMapper;
        this.currentUser = currentUser;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateEmailException("Bu e-posta adresi ile kayıtlı bir hesap zaten var.");
        }
        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(email);
        user.setPhone(blankToNull(request.phone()));
        user.setPasswordHash(passwordEncoder.encode(request.password()));   // BCrypt hash
        user.setRole(Role.USER);                                            // never taken from the client
        userRepository.save(user);
        return issueToken(user);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        // Same message for "unknown e-mail" and "wrong password" so attackers cannot discover accounts.
        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .filter(User::isEnabled)
                .orElseThrow(() -> new UnauthorizedException("E-posta veya parola hatalı."));
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new UnauthorizedException("E-posta veya parola hatalı.");
        }
        return issueToken(user);
    }

    /** Puts the token id on the blacklist until it expires. */
    public void logout(Claims claims) {
        if (claims != null) {
            blacklist.revoke(claims.getId(), claims.getExpiration().toInstant());
        }
    }

    @Transactional(readOnly = true)
    public UserResponse me() {
        return userRepository.findById(currentUser.id())
                .map(userMapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Kullanıcı bulunamadı."));
    }

    private AuthResponse issueToken(User user) {
        Instant expiresAt = jwtService.nextExpiry();
        String token = jwtService.generateToken(user, expiresAt);
        return new AuthResponse(token, expiresAt, userMapper.toResponse(user));
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
