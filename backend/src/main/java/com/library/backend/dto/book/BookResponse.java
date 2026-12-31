package com.library.backend.dto.book;

public record BookResponse(
        Long id,
        String title,
        String author,
        String isbn,
        String publisher,
        Integer publishedYear,
        Long categoryId,
        String categoryName,
        long totalCopies,
        long availableCopies) {
}
