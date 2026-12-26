//receive request from frontend and passes to service layer, then returns response to frontend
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

import com.library.backend.dto.category.CategoryRequest;
import com.library.backend.dto.category.CategoryResponse;
import com.library.backend.service.CategoryService;

import jakarta.validation.Valid;

@RestController     //handles web requests and returns JSON
//each address in this class starts with /api/categories
@RequestMapping("/api/categories")
public class CategoryController {

    //controller asks the service to do the work
    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    //get  /api/categories?search=...  -> list or search
    @GetMapping
    public List<CategoryResponse> getAll(@RequestParam(defaultValue = "") String search) {
        return categoryService.getAll(search);
    }

    //get /api/categories/1  -> one category
    @GetMapping("/{id}")
    public CategoryResponse getById(@PathVariable Long id) {
        return categoryService.getById(id);
    }

    //post /api/categories  -> add (replies 201 Created)
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CategoryResponse create(@Valid @RequestBody CategoryRequest request) {
        return categoryService.create(request);
    }

    //put /api/categories/1  -> update
    @PutMapping("/{id}")
    public CategoryResponse update(@PathVariable Long id, @Valid @RequestBody CategoryRequest request) {
        return categoryService.update(id, request);
    }

    //delete /api/categories/1  -> delete (replies 204 No Content)
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        categoryService.delete(id);
    }
}