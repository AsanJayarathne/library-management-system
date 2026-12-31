package com.library.backend.repository;

import com.library.backend.entity.Book;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface BookRepository extends JpaRepository<Book, Long> {
    boolean existsByCategoryId(Long categoryId);
    boolean existsByIsbnIgnoreCase(String isbn);
    boolean existsByIsbnIgnoreCaseAndIdNot(String isbn, Long id);

    @Query("""
            select b from Book b left join fetch b.category c
            where (:categoryId is null or c.id = :categoryId)
            and (:search = ''
                or lower(b.title) like lower(concat('%', :search, '%'))
                or lower(coalesce(b.author, '')) like lower(concat('%', :search, '%'))
                or lower(coalesce(b.isbn, '')) like lower(concat('%', :search, '%')))
            order by b.title asc
            """)
    List<Book> search(@Param("categoryId") Long categoryId, @Param("search") String search);
}
