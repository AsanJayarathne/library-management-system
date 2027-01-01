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

    // Process a book return, preserve the borrowing record, and make the physical copy available again
    @Transactional
    public BorrowingResponse returnBook(Long borrowingId) {
        Borrowing borrowing = borrowingRepository.findById(borrowingId)
                .orElseThrow(() -> new BusinessRuleException(HttpStatus.NOT_FOUND, "Borrowing record not found"));

        if (borrowing.getStatus() == BorrowingStatus.RETURNED) {
            throw new BusinessRuleException(HttpStatus.CONFLICT, "This book has already been returned");
        }

        borrowing.setReturnedDate(LocalDate.now());
        borrowing.setStatus(BorrowingStatus.RETURNED);

        BookCopy copy = borrowing.getBookCopy();
        copy.setStatus(CopyStatus.AVAILABLE);
        bookCopyRepository.save(copy);

        return toResponse(borrowingRepository.save(borrowing));
    }

    // Librarian: fetch all borrowing records or filter by status
    @Transactional(readOnly = true)
    public List<BorrowingResponse> getAllBorrowings(BorrowingStatus status) {
        List<Borrowing> list = (status == null)
                ? borrowingRepository.findAllByOrderByBorrowedDateDesc()
                : borrowingRepository.findByStatusOrderByDueDateAsc(status);
        return list.stream().map(this::toResponse).toList();
    }

    // Librarian: fetch active BORROWED records whose due date has passed
    @Transactional(readOnly = true)
    public List<BorrowingResponse> getOverdueBorrowings() {
        return borrowingRepository.findByStatusAndDueDateBefore(BorrowingStatus.BORROWED, LocalDate.now())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Student: fetch currently borrowed books for the logged-in user
    @Transactional(readOnly = true)
    public List<BorrowingResponse> getCurrentBorrowingsForUser(String username) {
        Student student = findStudentByUsername(username);
        return getMyCurrentBorrowings(student.getId());
    }

    // Student: fetch complete borrowing history for the logged-in user
    @Transactional(readOnly = true)
    public List<BorrowingResponse> getBorrowingHistoryForUser(String username) {
        Student student = findStudentByUsername(username);
        return getMyBorrowingHistory(student.getId());
    }

    private Student findStudentByUsername(String username) {
        return studentRepository.findByUserUsername(username)
                .orElseThrow(() -> new BusinessRuleException(HttpStatus.NOT_FOUND, "Student profile not found"));
    }

    // Student: fetch currently borrowed books (BORROWED or OVERDUE)
    @Transactional(readOnly = true)
    public List<BorrowingResponse> getMyCurrentBorrowings(Long studentId) {
        return borrowingRepository.findByStudentIdAndStatusInOrderByDueDateAsc(studentId, ACTIVE_STATUSES)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Student: fetch complete borrowing and return history
    @Transactional(readOnly = true)
    public List<BorrowingResponse> getMyBorrowingHistory(Long studentId) {
        return borrowingRepository.findByStudentIdOrderByBorrowedDateDesc(studentId)
                .stream()
                .map(this::toResponse)
                .toList();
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
