package com.library.backend.controller;

import com.library.backend.dto.auth.ChangePasswordRequest;
import com.library.backend.dto.auth.LoginRequest;
import com.library.backend.dto.auth.LoginResponse;
import com.library.backend.dto.auth.UserProfileResponse;
import com.library.backend.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @GetMapping("/me")
    public UserProfileResponse me(Authentication authentication) {
        return authService.getProfile(authentication.getName());
    }

    @PostMapping("/change-password")
    public UserProfileResponse changePassword(
            Authentication authentication,
            @Valid @RequestBody ChangePasswordRequest request) {
        return authService.changePassword(authentication.getName(), request);
    }
}
