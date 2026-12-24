package com.library.backend.dto.borrowing;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public class IssueBookRequest {

    @NotNull(message = "Student ID is required")
    private Long studentId;

    @NotNull(message = "Book copy ID is required")
    private Long bookCopyId;

    // Optional: if not provided, BorrowingService defaults to 14 days from today
    private LocalDate dueDate;

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public Long getBookCopyId() { return bookCopyId; }
    public void setBookCopyId(Long bookCopyId) { this.bookCopyId = bookCopyId; }

    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }
}
