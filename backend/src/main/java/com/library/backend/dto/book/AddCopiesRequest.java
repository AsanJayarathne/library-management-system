//data coming in when adding copies
package com.library.backend.dto.book;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AddCopiesRequest(
        @NotNull(message = "Please select a book")
        Long bookId,

        @Size(max = 50, message = "Accession number can have at most 50 characters")
        String accessionNumber,   //leave empty to auto generate

        @NotNull(message = "Quantity is required")
        @Min(value = 1, message = "Quantity must be at least 1")
        @Max(value = 50, message = "Add at most 50 copies at a time")
        Integer quantity) {
}