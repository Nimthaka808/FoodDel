package com.FoodDel.backend.controller;

import com.FoodDel.backend.entity.AppUser;
import com.FoodDel.backend.entity.AuthToken;
import com.FoodDel.backend.service.AuthService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService auth;

    public AuthController(AuthService auth) { this.auth = auth; }

    public record AuthRequest(String email, String password) {}
    public record SignupRequest(String name, String email, String password) {}

    @PostMapping("/signup")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> signup(@RequestBody SignupRequest request) {
        validate(request.name(), request.email(), request.password());
        AppUser user = auth.signup(request.name(), request.email(), request.password());
        AuthToken token = auth.login(user.getEmail(), request.password());
        return response(token);
    }

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody AuthRequest request) {
        if (request.email() == null || request.password() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email and password are required");
        }
        return response(auth.login(request.email(), request.password()));
    }

    @GetMapping("/me")
    public Map<String, Object> me(@RequestHeader(value = "Authorization", required = false) String authorization) {
        AppUser user = auth.requireUser(authorization);
        return Map.of("name", user.getName(), "email", user.getEmail(), "role", user.getRole());
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(@RequestHeader(value = "Authorization", required = false) String authorization) {
        auth.logout(authorization);
    }

    private Map<String, Object> response(AuthToken token) {
        AppUser user = token.getUser();
        return Map.of(
                "token", token.getToken(),
                "expiresAt", token.getExpiresAt().toString(),
                "user", Map.of("name", user.getName(), "email", user.getEmail(), "role", user.getRole())
        );
    }

    private void validate(String name, String email, String password) {
        if (name == null || name.isBlank() || email == null || email.isBlank() || password == null || password.length() < 8) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name and email are required and password must be at least 8 characters");
        }
    }
}
