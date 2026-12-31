package com.library.backend.service;

import com.library.backend.dto.book.BookRequest;
import com.library.backend.dto.book.BookResponse;
import com.library.backend.entity.Book;
import com.library.backend.entity.Category;
import com.library.backend.entity.enums.CopyStatus;
import com.library.backend.exception.BusinessRuleException;
import com.library.backend.repository.BookCopyRepository;
import com.library.backend.repository.BookRepository;
import com.library.backend.repository.CategoryRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class BookService {

    private final BookRepository bookRepository;
    private final CategoryRepository categoryRepository;
    private final BookCopyRepository bookCopyRepository;

    public BookService(
            BookRepository bookRepository,
            CategoryRepository categoryRepository,
            BookCopyRepository bookCopyRepository) {
        this.bookRepository = bookRepository;
        this.categoryRepository = categoryRepository;
        this.bookCopyRepository = bookCopyRepository;
    }

    @Transactional(readOnly = true)
    public List<BookResponse> search(Long categoryId, String search) {
        String term = search == null ? "" : search.trim();
        return bookRepository.search(categoryId, term).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public BookResponse getById(Long id) {
        return toResponse(find(id));
    }

    public BookResponse create(BookRequest request) {
        String isbn = normalize(request.isbn());
        if (isbn != null && bookRepository.existsByIsbnIgnoreCase(isbn)) {
            throw new BusinessRuleException("A book with this ISBN already exists");
        }
        Book book = new Book();
        applyRequest(book, request, isbn);
        return toResponse(bookRepository.save(book));
    }

    public BookResponse update(Long id, BookRequest request) {
        Book book = find(id);
        String isbn = normalize(request.isbn());
        if (isbn != null && bookRepository.existsByIsbnIgnoreCaseAndIdNot(isbn, id)) {
            throw new BusinessRuleException("A book with this ISBN already exists");
        }
        applyRequest(book, request, isbn);
        return toResponse(bookRepository.save(book));
    }

    public void delete(Long id) {
        Book book = find(id);
        if (bookCopyRepository.existsByBookId(id)) {
            throw new BusinessRuleException("Cannot delete: this book has physical copies. Remove its copies first.");
        }
        bookRepository.delete(book);
    }

    private void applyRequest(Book book, BookRequest request, String isbn) {
        book.setTitle(request.title().trim());
        book.setAuthor(normalize(request.author()));
        book.setIsbn(isbn);
        book.setPublisher(normalize(request.publisher()));
        book.setPublishedYear(request.publishedYear());
        if (request.categoryId() != null) {
            Category category = categoryRepository.findById(request.categoryId())
                    .orElseThrow(() -> new BusinessRuleException(HttpStatus.NOT_FOUND, "Category not found"));
            book.setCategory(category);
        } else {
            book.setCategory(null);
        }
    }

    private Book find(Long id) {
        return bookRepository.findById(id)
                .orElseThrow(() -> new BusinessRuleException(HttpStatus.NOT_FOUND, "Book not found"));
    }

    private String normalize(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private BookResponse toResponse(Book book) {
        long total = bookCopyRepository.countByBookId(book.getId());
        long available = bookCopyRepository.countByBookIdAndStatus(book.getId(), CopyStatus.AVAILABLE);
        return new BookResponse(
                book.getId(),
                book.getTitle(),
                book.getAuthor(),
                book.getIsbn(),
                book.getPublisher(),
                book.getPublishedYear(),
                book.getCategory() != null ? book.getCategory().getId() : null,
                book.getCategory() != null ? book.getCategory().getName() : null,
                total,
                available
        );
    }
}
