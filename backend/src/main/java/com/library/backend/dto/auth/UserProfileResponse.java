package com.library.backend.dto.auth;

public record UserProfileResponse(
        Long id,
        String username,
        String email,
        String role,
        String fullName,
        String studentId,
        String department,
        boolean mustChangePassword,
        boolean isActive) {
}
