package com.library.backend.dto.dashboard;

import com.library.backend.dto.borrowing.BorrowingResponse;
import java.util.List;

public record StudentDashboardResponse(
        long currentlyBorrowed,
        long maxAllowed,
        long overdueCount,
        long totalHistoryCount,
        List<BorrowingResponse> activeBorrowings) {
}
