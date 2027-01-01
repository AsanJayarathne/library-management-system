package com.library.backend.repository;

import com.library.backend.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface StudentRepository extends JpaRepository<Student, Long> {
    boolean existsByStudentId(String studentId);
    Optional<Student> findByUserId(Long userId);
    Optional<Student> findByUserUsername(String username);
    List<Student> findByStudentIdContainingIgnoreCaseOrFullNameContainingIgnoreCase(String studentId, String fullName);
}

