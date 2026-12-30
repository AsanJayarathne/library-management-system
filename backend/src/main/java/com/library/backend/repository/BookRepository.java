//temporary
//after Book Management member's Book entity has created ,replace !!!!!

package com.library.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.library.backend.entity.Book;
public interface BookRepository extends JpaRepository<Book, Long> {
    boolean existsByCategoryId(Long categoryId);
}
