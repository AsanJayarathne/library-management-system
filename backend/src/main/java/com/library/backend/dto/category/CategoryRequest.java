package com.library.backend.dto.category;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CategoryRequest(
        @NotBlank(message = "Category name is required")
        @Size(max = 100, message = "Name can have at most 100 characters")
        String name,

        @Size(max = 1000, message = "Description can have at most 1000 characters")
        String description) {
}