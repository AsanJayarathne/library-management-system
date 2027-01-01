package com.library.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.library.backend.entity.BookCopy;
import com.library.backend.entity.enums.CopyStatus;

public interface BookCopyRepository extends JpaRepository<BookCopy, Long> {

    boolean existsByAccessionNumberIgnoreCase(String accessionNumber);

    boolean existsByAccessionNumberIgnoreCaseAndIdNot(String accessionNumber, Long id);

    boolean existsByBookId(Long bookId);

    long countByBookId(Long bookId);

    long countByBookIdAndStatus(Long bookId, CopyStatus status);

    long countByStatus(CopyStatus status);

    // JPQL (works on Java classes, not SQL tables). A null filter is ignored.
    @Query("""
            select c from BookCopy c join fetch c.book b
            where (:bookId is null or b.id = :bookId)
            and (:status is null or c.status = :status)
            and lower(c.accessionNumber) like lower(concat('%', :search, '%'))
            order by c.accessionNumber
            """)
    List<BookCopy> search(@Param("bookId") Long bookId,
                        @Param("status") CopyStatus status,
                        @Param("search") String search);
}


