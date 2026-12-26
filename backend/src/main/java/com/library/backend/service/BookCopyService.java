//the rules for phisical copies of books
package com.library.backend.service;
import java.util.ArrayList;
import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.library.backend.dto.book.AddCopiesRequest;
import com.library.backend.dto.book.BookCopyResponse;
import com.library.backend.dto.book.BookOption;
import com.library.backend.dto.book.UpdateCopyRequest;
import com.library.backend.entity.Book;
import com.library.backend.entity.BookCopy;
import com.library.backend.entity.enums.CopyStatus;
import com.library.backend.exception.BusinessRuleException;
import com.library.backend.repository.BookCopyRepository;
import com.library.backend.repository.BookRepository;
@Service
@Transactional

public class BookCopyService {
    private final BookCopyRepository copyRepository;
    private final BookRepository bookRepository;
    
    public BookCopyService(BookCopyRepository copyRepository, BookRepository bookRepository) {
        this.copyRepository = copyRepository;
        this.bookRepository = bookRepository;
    }
    
    //list copies,filtered by book status or accession number
    @Transactional(readOnly = true)
    public List<BookCopyResponse> search(Long bookId, CopyStatus status, String search) {
        return copyRepository.search(bookId, status, search.trim())
                .stream().map(BookCopyResponse::from).toList();
            }

    //get one copy
    @Transactional(readOnly = true)
    public BookCopyResponse getById(Long id) {
        return BookCopyResponse.from(find(id)); 
    }
    
    //book names for the dropdown,sorted by title
    @Transactional(readOnly = true)
    public List<BookOption> getBookOptions() {
            return bookRepository.findAll(Sort.by("title")).stream()
                .map(b -> new BookOption(b.getId(), b.getTitle())).toList();
    }

    //add one or more copies of a book
    public List<BookCopyResponse> addCopies(AddCopiesRequest request) {
        //book must exist
        Book book = bookRepository.findById(request.bookId()).orElseThrow(
                () -> new BusinessRuleException(HttpStatus.NOT_FOUND, "Book not found"));

        //number typed by the user (empty means auto-generate)
        String manual = request.accessionNumber() == null ? "" : request.accessionNumber().trim();
        //typed number can only be used for one copy
        if (!manual.isEmpty() && request.quantity() > 1) {
            throw new BusinessRuleException("Leave the accession number empty to add more than one copy");
        }
        if (!manual.isEmpty() && copyRepository.existsByAccessionNumberIgnoreCase(manual)) {
            throw new BusinessRuleException("This accession number is already used");
        }

        List<BookCopyResponse> created = new ArrayList<>();
        int sequence = 1;
        for (int i = 0; i < request.quantity(); i++) {
            String number = manual.toUpperCase();
            if (number.isEmpty()) {
                //make a number like BK0010-001, skipping ones already used
                do {
                    number = String.format("BK%04d-%03d", book.getId(), sequence++);
                } while (copyRepository.existsByAccessionNumberIgnoreCase(number));
            }
            BookCopy copy = new BookCopy();
            copy.setBook(book);
            copy.setAccessionNumber(number);
            copy.setStatus(CopyStatus.AVAILABLE);
            created.add(BookCopyResponse.from(copyRepository.save(copy)));
        }
        return created;
    }

    //change a copy's accession number or status
    public BookCopyResponse update(Long id, UpdateCopyRequest request) {
        BookCopy copy = find(id);
        String number = request.accessionNumber().trim().toUpperCase();
        // The number must not belong to another copy
        if (copyRepository.existsByAccessionNumberIgnoreCaseAndIdNot(number, id)) {
            throw new BusinessRuleException("This accession number is already used");
        }
        //only Issue / Return can change the BORROWED status
        boolean wasBorrowed = copy.getStatus() == CopyStatus.BORROWED;
        boolean willBeBorrowed = request.status() == CopyStatus.BORROWED;
        if (wasBorrowed != willBeBorrowed) {
            throw new BusinessRuleException("Use Issue / Return to change the BORROWED status");
        }
        copy.setAccessionNumber(number);
        copy.setStatus(request.status());
        return BookCopyResponse.from(copyRepository.save(copy));
    }

    //remove a copy, unless someone has borrowed it
    public void delete(Long id) {
        BookCopy copy = find(id);
        if (copy.getStatus() == CopyStatus.BORROWED) {
            throw new BusinessRuleException("Cannot delete a borrowed copy");
        }
        copyRepository.delete(copy);
    }

    //helper: find a copy, or show "not found"
    private BookCopy find(Long id) {
        return copyRepository.findById(id).orElseThrow(
                () -> new BusinessRuleException(HttpStatus.NOT_FOUND, "Book copy not found"));
    }
}
