package com.library.backend.repository;

import com.library.backend.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface StudentRepository extends JpaRepository<Student, Long> {
    boolean existsByStudentId(String studentId);
    List<Student> findByStudentIdContainingIgnoreCaseOrFullNameContainingIgnoreCase(String studentId, String fullName);
}

