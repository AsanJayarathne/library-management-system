package com.library.backend.repository;

import com.library.backend.entity.Borrowing;
import com.library.backend.entity.enums.BorrowingStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface BorrowingRepository extends JpaRepository<Borrowing, Long> {

    // Count how many unreturned books (BORROWED or OVERDUE) a student currently has
    long countByStudentIdAndStatusIn(Long studentId, List<BorrowingStatus> statuses);

    // Prevent issuing a physical copy that already has an active borrowing
    boolean existsByBookCopyIdAndStatusIn(Long bookCopyId, List<BorrowingStatus> statuses);

    // Librarian: view all borrowing records (newest first)
    List<Borrowing> findAllByOrderByBorrowedDateDesc();

    // Librarian: filter records by status (BORROWED, RETURNED, OVERDUE)
    List<Borrowing> findByStatusOrderByDueDateAsc(BorrowingStatus status);

    // Student: view full borrowing history
    List<Borrowing> findByStudentIdOrderByBorrowedDateDesc(Long studentId);

    // Student: view currently borrowed books (BORROWED or OVERDUE)
    List<Borrowing> findByStudentIdAndStatusInOrderByDueDateAsc(Long studentId, List<BorrowingStatus> statuses);

    // Find active BORROWED records whose due date has already passed
    List<Borrowing> findByStatusAndDueDateBefore(BorrowingStatus status, LocalDate date);
}
