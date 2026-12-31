package com.library.backend.dto.book;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record BookRequest(
        @NotBlank(message = "Book title is required")
        @Size(max = 255, message = "Title can have at most 255 characters")
        String title,

        @Size(max = 255, message = "Author can have at most 255 characters")
        String author,

        @Size(max = 50, message = "ISBN can have at most 50 characters")
        String isbn,

        @Size(max = 255, message = "Publisher can have at most 255 characters")
        String publisher,

        @Min(value = 1000, message = "Published year must be valid")
        @Max(value = 2100, message = "Published year must be valid")
        Integer publishedYear,

        Long categoryId) {
}
