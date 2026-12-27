package com.library.backend.service;

import com.library.backend.dto.borrowing.BorrowingResponse;
import com.library.backend.dto.borrowing.IssueBookRequest;
import com.library.backend.entity.*;
import com.library.backend.entity.enums.BorrowingStatus;
import com.library.backend.entity.enums.CopyStatus;
import com.library.backend.exception.BusinessRuleException;
import com.library.backend.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class BorrowingService {

    // Library borrowing policy constants
    private static final int MAX_ACTIVE_BOOKS = 3;
    private static final int DEFAULT_BORROWING_DAYS = 14;
    private static final List<BorrowingStatus> ACTIVE_STATUSES =
            List.of(BorrowingStatus.BORROWED, BorrowingStatus.OVERDUE);

    // Repository dependencies injected by Spring
    private final BorrowingRepository borrowingRepository;
    private final StudentRepository studentRepository;
    private final BookCopyRepository bookCopyRepository;
    private final UserRepository userRepository;

    public BorrowingService(
            BorrowingRepository borrowingRepository,
            StudentRepository studentRepository,
            BookCopyRepository bookCopyRepository,
            UserRepository userRepository) {
        this.borrowingRepository = borrowingRepository;
        this.studentRepository = studentRepository;
        this.bookCopyRepository = bookCopyRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public BorrowingResponse issueBook(IssueBookRequest request, String librarianUsername) {
        // Validate student exists, is active, and has not reached the 3-book limit
        Student student = studentRepository.findById(request.getStudentId())
                .orElseThrow(() -> new BusinessRuleException(HttpStatus.NOT_FOUND, "Student not found"));

        if (!Boolean.TRUE.equals(student.getUser().getIsActive())) {
            throw new BusinessRuleException(HttpStatus.BAD_REQUEST, "Inactive student cannot borrow books");
        }

        long activeCount = borrowingRepository.countByStudentIdAndStatusIn(student.getId(), ACTIVE_STATUSES);
        if (activeCount >= MAX_ACTIVE_BOOKS) {
            throw new BusinessRuleException(HttpStatus.BAD_REQUEST,
                    "Student has reached the maximum limit of " + MAX_ACTIVE_BOOKS + " borrowed books");
        }

        // Validate physical book copy is available and look up the issuing librarian
        BookCopy copy = bookCopyRepository.findById(request.getBookCopyId())
                .orElseThrow(() -> new BusinessRuleException(HttpStatus.NOT_FOUND, "Book copy not found"));

        if (copy.getStatus() != CopyStatus.AVAILABLE ||
                borrowingRepository.existsByBookCopyIdAndStatusIn(copy.getId(), ACTIVE_STATUSES)) {
            throw new BusinessRuleException(HttpStatus.CONFLICT, "Book copy is not available for borrowing");
        }

        User librarian = userRepository.findByUsername(librarianUsername)
                .orElseThrow(() -> new BusinessRuleException(HttpStatus.NOT_FOUND, "Librarian account not found"));

        // Calculate due date (default 14 days) and update both tables atomically
        LocalDate today = LocalDate.now();
        LocalDate dueDate = request.getDueDate() != null ? request.getDueDate() : today.plusDays(DEFAULT_BORROWING_DAYS);
        if (dueDate.isBefore(today)) {
            throw new BusinessRuleException(HttpStatus.BAD_REQUEST, "Due date cannot be in the past");
        }

        copy.setStatus(CopyStatus.BORROWED);
        bookCopyRepository.save(copy);

        Borrowing borrowing = new Borrowing();
        borrowing.setStudent(student);
        borrowing.setBookCopy(copy);
        borrowing.setIssuedBy(librarian);
        borrowing.setBorrowedDate(today);
        borrowing.setDueDate(dueDate);
        borrowing.setStatus(BorrowingStatus.BORROWED);

        return toResponse(borrowingRepository.save(borrowing));
    }

    // Map Borrowing entity to safe BorrowingResponse DTO (and compute overdue status dynamically)
    private BorrowingResponse toResponse(Borrowing b) {
        BorrowingResponse dto = new BorrowingResponse();
        dto.setId(b.getId());
        dto.setStudentId(b.getStudent().getId());
        dto.setStudentUniversityId(b.getStudent().getStudentId());
        dto.setStudentName(b.getStudent().getFullName());
        dto.setBookCopyId(b.getBookCopy().getId());
        dto.setAccessionNumber(b.getBookCopy().getAccessionNumber());
        dto.setBookId(b.getBookCopy().getBook().getId());
        dto.setBookTitle(b.getBookCopy().getBook().getTitle());
        dto.setBookIsbn(b.getBookCopy().getBook().getIsbn());
        dto.setIssuedByUsername(b.getIssuedBy().getUsername());
        dto.setBorrowedDate(b.getBorrowedDate());
        dto.setDueDate(b.getDueDate());
        dto.setReturnedDate(b.getReturnedDate());
        BorrowingStatus effectiveStatus = (b.getStatus() == BorrowingStatus.BORROWED
                && b.getDueDate().isBefore(LocalDate.now()))
                ? BorrowingStatus.OVERDUE
                : b.getStatus();
        dto.setStatus(effectiveStatus);
        return dto;
    }
}
