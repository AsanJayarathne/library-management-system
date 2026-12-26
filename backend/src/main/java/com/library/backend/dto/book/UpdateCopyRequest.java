//data coming in when editing a copy
package com.library.backend.dto.book;

import com.library.backend.entity.enums.CopyStatus;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateCopyRequest(
    //only accession num and status can be changed.copy cant be moved to another book
        @NotBlank(message = "Accession number is required")
        @Size(max = 50, message = "Accession number can have at most 50 characters")
        String accessionNumber,

        @NotNull(message = "Status is required")
        CopyStatus status) {
}