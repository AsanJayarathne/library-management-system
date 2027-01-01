package com.library.backend.dto.dashboard;

import com.library.backend.dto.borrowing.BorrowingResponse;
import java.util.List;

public record LibrarianDashboardResponse(
        long totalBooks,
        long totalCopies,
        long availableCopies,
        long totalStudents,
        long activeBorrowings,
        long overdueBorrowings,
        long totalCategories,
        List<BorrowingResponse> overdueRecords,
        List<BorrowingResponse> recentBorrowings) {
}
