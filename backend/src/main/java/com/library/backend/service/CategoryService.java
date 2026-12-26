//rules for categories

package com.library.backend.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.library.backend.dto.category.CategoryRequest;
import com.library.backend.dto.category.CategoryResponse;
import com.library.backend.entity.Category;
import com.library.backend.exception.BusinessRuleException;
import com.library.backend.repository.BookRepository;
import com.library.backend.repository.CategoryRepository;

@Service
@Transactional
public class CategoryService {

    private final CategoryRepository categoryRepository;    //work with categories table
    private final BookRepository bookRepository;    //check if a category hass books

    //constructor injection
    public CategoryService(CategoryRepository categoryRepository, BookRepository bookRepository) {
        this.categoryRepository = categoryRepository;
        this.bookRepository = bookRepository;
    }

    //get all categories, optionally filtered by search term
    @Transactional(readOnly = true)
    public List<CategoryResponse> getAll(String search) {
        return categoryRepository.findByNameContainingIgnoreCaseOrderByNameAsc(search.trim())
                .stream().map(CategoryResponse::from).toList();
    }

    //get a category by id
    @Transactional(readOnly = true)
    public CategoryResponse getById(Long id) {
        return CategoryResponse.from(find(id));
    }

    //add a new category, checking for duplicates
    public CategoryResponse create(CategoryRequest request) {
        String name = request.name().trim();
        if (categoryRepository.existsByNameIgnoreCase(name)) {
            throw new BusinessRuleException("A category with this name already exists");
        }
        Category category = new Category();
        category.setName(name);
        category.setDescription(request.description());
        return CategoryResponse.from(categoryRepository.save(category));    //return the saved category as a response
    }

    //update an existing category, checking for duplicates
    public CategoryResponse update(Long id, CategoryRequest request) {
        Category category = find(id);
        String name = request.name().trim();
        //check if another category with the same name exists (ignoring case) and has a different id
        if (categoryRepository.existsByNameIgnoreCaseAndIdNot(name, id)) {
            throw new BusinessRuleException("A category with this name already exists");
        }
        category.setName(name);
        category.setDescription(request.description());
        return CategoryResponse.from(categoryRepository.save(category));
    }

    //delete a category, only if it has no books associated with it
    public void delete(Long id) {
        Category category = find(id);
        //only remove categories that have no books
        if (bookRepository.existsByCategoryId(id)) {
            throw new BusinessRuleException("Cannot delete: books are using this category");
        }
        categoryRepository.delete(category);
    }

    //helper method to find a category by id, throwing an exception if not found
    private Category find(Long id) {
        return categoryRepository.findById(id).orElseThrow(
                () -> new BusinessRuleException(HttpStatus.NOT_FOUND, "Category not found"));
    }
}