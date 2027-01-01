package com.library.backend.controller;

import com.library.backend.dto.borrowing.BorrowingResponse;
import com.library.backend.dto.borrowing.IssueBookRequest;
import com.library.backend.entity.enums.BorrowingStatus;
import com.library.backend.service.BorrowingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

// Handles REST API requests for book borrowing, returns, and borrowing history
@RestController
@RequestMapping("/api/borrowings")
public class BorrowingController {

    private final BorrowingService borrowingService;

    public BorrowingController(BorrowingService borrowingService) {
        this.borrowingService = borrowingService;
    }

    // Issue an available physical book copy to an active student
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BorrowingResponse issueBook(
            @Valid @RequestBody IssueBookRequest request,
            Principal principal,
            @RequestHeader(value = "X-Librarian-Username", defaultValue = "librarian") String fallbackUsername) {
        String librarianUsername = (principal != null) ? principal.getName() : fallbackUsername;
        return borrowingService.issueBook(request, librarianUsername);
    }

    // Process a book return and mark the physical copy available again
    @PostMapping("/{id}/return")
    public BorrowingResponse returnBook(@PathVariable Long id) {
        return borrowingService.returnBook(id);
    }

    // View all borrowing records, or filter by status (BORROWED, RETURNED, OVERDUE)
    @GetMapping
    public List<BorrowingResponse> getAllBorrowings(
            @RequestParam(required = false) BorrowingStatus status) {
        return borrowingService.getAllBorrowings(status);
    }

    // View all active borrowings past their due date
    @GetMapping("/overdue")
    public List<BorrowingResponse> getOverdueBorrowings() {
        return borrowingService.getOverdueBorrowings();
    }

    // Logged-in student: view my currently borrowed books
    @GetMapping("/my/current")
    public List<BorrowingResponse> getMyCurrent(Authentication authentication) {
        return borrowingService.getCurrentBorrowingsForUser(authentication.getName());
    }

    // Logged-in student: view my complete borrowing history
    @GetMapping("/my/history")
    public List<BorrowingResponse> getMyHistory(Authentication authentication) {
        return borrowingService.getBorrowingHistoryForUser(authentication.getName());
    }

    // Librarian: view currently borrowed books for a student
    @GetMapping("/student/{studentId}/current")
    public List<BorrowingResponse> getMyCurrentBorrowings(@PathVariable Long studentId) {
        return borrowingService.getMyCurrentBorrowings(studentId);
    }

    // View complete borrowing and return history for a student
    @GetMapping("/student/{studentId}/history")
    public List<BorrowingResponse> getMyBorrowingHistory(@PathVariable Long studentId) {
        return borrowingService.getMyBorrowingHistory(studentId);
    }
}
