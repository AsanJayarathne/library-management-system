package com.library.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.library.backend.dto.book.AddCopiesRequest;
import com.library.backend.dto.book.BookCopyResponse;
import com.library.backend.dto.book.BookOption;
import com.library.backend.dto.book.UpdateCopyRequest;
import com.library.backend.entity.enums.CopyStatus;
import com.library.backend.service.BookCopyService;

import jakarta.validation.Valid;

//handles web requests for book copies
@RestController
@RequestMapping("/api/book-copies")
public class BookCopyController {

    private final BookCopyService copyService;

    public BookCopyController(BookCopyService copyService) {
        this.copyService = copyService;
    }

    //GET /api/book-copies  -> list, with optional filters
    @GetMapping
    public List<BookCopyResponse> search(@RequestParam(required = false) Long bookId,
                                        @RequestParam(required = false) CopyStatus status,
                                        @RequestParam(defaultValue = "") String search) {
        return copyService.search(bookId, status, search);
    }

    //GET /api/book-copies/book-options  -> books for the dropdown
    @GetMapping("/book-options")
    public List<BookOption> bookOptions() {
        return copyService.getBookOptions();
    }

    //GET /api/book-copies/1  -> one copy
    @GetMapping("/{id}")
    public BookCopyResponse getById(@PathVariable Long id) {
        return copyService.getById(id);
    }

    //POST /api/book-copies  -> add copies
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public List<BookCopyResponse> add(@Valid @RequestBody AddCopiesRequest request) {
        return copyService.addCopies(request);
    }

    //PUT /api/book-copies/1  -> update a copy
    @PutMapping("/{id}")
    public BookCopyResponse update(@PathVariable Long id, @Valid @RequestBody UpdateCopyRequest request) {
        return copyService.update(id, request);
    }

    //DELETE /api/book-copies/1  -> delete a copy
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        copyService.delete(id);
    }
}