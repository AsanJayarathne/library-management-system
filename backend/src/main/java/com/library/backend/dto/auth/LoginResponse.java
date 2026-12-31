package com.library.backend.dto.auth;

public record LoginResponse(
        String token,
        UserProfileResponse user) {
}
