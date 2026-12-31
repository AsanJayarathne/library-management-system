package com.library.backend.service;

import com.library.backend.dto.borrowing.BorrowingResponse;
import com.library.backend.dto.dashboard.LibrarianDashboardResponse;
import com.library.backend.dto.dashboard.StudentDashboardResponse;
import com.library.backend.entity.Student;
import com.library.backend.entity.enums.BorrowingStatus;
import com.library.backend.entity.enums.CopyStatus;
import com.library.backend.exception.BusinessRuleException;
import com.library.backend.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DashboardService {

    private static final int MAX_ACTIVE_BOOKS = 3;

    private final BookRepository bookRepository;
    private final BookCopyRepository bookCopyRepository;
    private final StudentRepository studentRepository;
    private final CategoryRepository categoryRepository;
    private final BorrowingService borrowingService;

    public DashboardService(
            BookRepository bookRepository,
            BookCopyRepository bookCopyRepository,
            StudentRepository studentRepository,
            CategoryRepository categoryRepository,
            BorrowingService borrowingService) {
        this.bookRepository = bookRepository;
        this.bookCopyRepository = bookCopyRepository;
        this.studentRepository = studentRepository;
        this.categoryRepository = categoryRepository;
        this.borrowingService = borrowingService;
    }

    @Transactional(readOnly = true)
    public LibrarianDashboardResponse getLibrarianDashboard() {
        List<BorrowingResponse> all = borrowingService.getAllBorrowings(null);
        List<BorrowingResponse> active = all.stream()
                .filter(b -> b.getStatus() == BorrowingStatus.BORROWED || b.getStatus() == BorrowingStatus.OVERDUE)
                .toList();
        List<BorrowingResponse> overdue = all.stream()
                .filter(b -> b.getStatus() == BorrowingStatus.OVERDUE)
                .toList();
        List<BorrowingResponse> recent = all.stream().limit(5).toList();

        return new LibrarianDashboardResponse(
                bookRepository.count(),
                bookCopyRepository.count(),
                bookCopyRepository.countByStatus(CopyStatus.AVAILABLE),
                studentRepository.count(),
                active.size(),
                overdue.size(),
                categoryRepository.count(),
                overdue,
                recent
        );
    }

    @Transactional(readOnly = true)
    public StudentDashboardResponse getStudentDashboard(String username) {
        Student student = studentRepository.findByUserUsername(username)
                .orElseThrow(() -> new BusinessRuleException(HttpStatus.NOT_FOUND, "Student profile not found"));
        List<BorrowingResponse> active = borrowingService.getMyCurrentBorrowings(student.getId());
        List<BorrowingResponse> history = borrowingService.getMyBorrowingHistory(student.getId());
        long overdueCount = active.stream()
                .filter(b -> b.getStatus() == BorrowingStatus.OVERDUE)
                .count();

        return new StudentDashboardResponse(
                active.size(),
                MAX_ACTIVE_BOOKS,
                overdueCount,
                history.size(),
                active
        );
    }
}
