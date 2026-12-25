package com.FoodDel.backend.service;

import com.FoodDel.backend.entity.AppUser;
import com.FoodDel.backend.entity.AuthToken;
import com.FoodDel.backend.repository.AppUserRepository;
import com.FoodDel.backend.repository.AuthTokenRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

@Service
public class AuthService {
    private final AppUserRepository users;
    private final AuthTokenRepository tokens;
    private final PasswordService passwords;

    @Value("${app.manager.name}") private String managerName;
    @Value("${app.manager.email}") private String managerEmail;
    @Value("${app.manager.password}") private String managerPassword;
    @Value("${app.session.hours}") private long sessionHours;

    public AuthService(AppUserRepository users, AuthTokenRepository tokens, PasswordService passwords) {
        this.users = users;
        this.tokens = tokens;
        this.passwords = passwords;
    }

    @PostConstruct
    public void seedManager() {
        if (managerEmail == null || managerEmail.isBlank() || managerPassword == null || managerPassword.isBlank()) return;
        users.findByEmailIgnoreCase(managerEmail).orElseGet(() -> {
            AppUser user = new AppUser();
            user.setName(managerName);
            user.setEmail(managerEmail.toLowerCase());
            user.setPasswordHash(passwords.hash(managerPassword));
            user.setRole("MANAGER");
            return users.save(user);
        });
    }

    public AppUser signup(String name, String email, String password) {
        String normalized = email.trim().toLowerCase();
        if (users.findByEmailIgnoreCase(normalized).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists");
        }
        AppUser user = new AppUser();
        user.setName(name.trim());
        user.setEmail(normalized);
        user.setPasswordHash(passwords.hash(password));
        user.setRole("CUSTOMER");
        return users.save(user);
    }

    public AuthToken login(String email, String password) {
        AppUser user = users.findByEmailIgnoreCase(email.trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));
        if (!passwords.matches(password, user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }
        AuthToken token = new AuthToken();
        token.setToken(UUID.randomUUID().toString().replace("-", ""));
        token.setUser(user);
        token.setExpiresAt(Instant.now().plus(sessionHours, ChronoUnit.HOURS));
        return tokens.save(token);
    }

    public AppUser requireUser(String authorization) {
        String raw = bearer(authorization);
        AuthToken token = tokens.findByToken(raw)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Login required"));
        if (token.getExpiresAt().isBefore(Instant.now())) {
            tokens.delete(token);
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Session expired");
        }
        return token.getUser();
    }

    public AppUser requireManager(String authorization) {
        AppUser user = requireUser(authorization);
        if (!"MANAGER".equals(user.getRole())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Manager access required");
        }
        return user;
    }

    public void logout(String authorization) {
        tokens.findByToken(bearer(authorization)).ifPresent(tokens::delete);
    }

    private String bearer(String authorization) {
        if (authorization == null || !authorization.startsWith("Bearer ") || authorization.length() <= 7) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Login required");
        }
        return authorization.substring(7).trim();
    }
}
