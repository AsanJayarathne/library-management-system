package com.library.backend.dto.book;

import com.library.backend.entity.BookCopy;
import com.library.backend.entity.enums.CopyStatus;

public record BookCopyResponse(Long id, Long bookId, String bookTitle,
                            String accessionNumber, CopyStatus status) {
    public static BookCopyResponse from(BookCopy c) {
        return new BookCopyResponse(c.getId(), c.getBook().getId(), c.getBook().getTitle(),
                c.getAccessionNumber(), c.getStatus());
    }
}