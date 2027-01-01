package com.library.backend.service;

import com.library.backend.dto.student.StudentRequestDTO;
import com.library.backend.dto.student.StudentResponseDTO;
import com.library.backend.entity.Student;
import com.library.backend.entity.User;
import com.library.backend.entity.enums.Role;
import com.library.backend.exception.BusinessRuleException;
import com.library.backend.repository.StudentRepository;
import com.library.backend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public StudentService(StudentRepository studentRepository,
                          UserRepository userRepository,
                          PasswordEncoder passwordEncoder) {
        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public StudentResponseDTO createStudent(StudentRequestDTO request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new BusinessRuleException(HttpStatus.CONFLICT, "Username already exists");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BusinessRuleException(HttpStatus.CONFLICT, "Email already exists");
        }
        if (studentRepository.existsByStudentId(request.getStudentId())) {
            throw new BusinessRuleException(HttpStatus.CONFLICT, "Student ID already exists");
        }

        String rawTempPassword = generateTempPassword(8);

        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(rawTempPassword));
        user.setRole(Role.STUDENT);
        user.setIsActive(true);
        user.setMustChangePassword(true);

        User savedUser = userRepository.save(user);

        Student student = new Student();
        student.setUser(savedUser);
        student.setStudentId(request.getStudentId());
        student.setFullName(request.getFullName());
        student.setDepartment(request.getDepartment());
        student.setPhone(request.getPhone());

        Student savedStudent = studentRepository.save(student);

        StudentResponseDTO response = mapToResponse(savedStudent);
        response.setTemporaryPassword(rawTempPassword);
        return response;
    }

    public List<StudentResponseDTO> getAllStudents(String search) {
        List<Student> students;
        if (search != null && !search.trim().isEmpty()) {
            students = studentRepository
                    .findByStudentIdContainingIgnoreCaseOrFullNameContainingIgnoreCase(search.trim(), search.trim());
        } else {
            students = studentRepository.findAll();
        }
        return students.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public StudentResponseDTO getStudentById(Long id) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new BusinessRuleException(HttpStatus.NOT_FOUND, "Student not found with id: " + id));
        return mapToResponse(student);
    }

    @Transactional
    public StudentResponseDTO updateStudent(Long id, StudentRequestDTO request) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new BusinessRuleException(HttpStatus.NOT_FOUND, "Student not found with id: " + id));

        User user = student.getUser();

        if (!user.getEmail().equalsIgnoreCase(request.getEmail()) && userRepository.existsByEmail(request.getEmail())) {
            throw new BusinessRuleException(HttpStatus.CONFLICT, "Email already exists");
        }
        if (!student.getStudentId().equalsIgnoreCase(request.getStudentId()) && studentRepository.existsByStudentId(request.getStudentId())) {
            throw new BusinessRuleException(HttpStatus.CONFLICT, "Student ID already exists");
        }

        user.setEmail(request.getEmail());
        if (request.getIsActive() != null) {
            user.setIsActive(request.getIsActive());
        }
        userRepository.save(user);

        student.setStudentId(request.getStudentId());
        student.setFullName(request.getFullName());
        student.setDepartment(request.getDepartment());
        student.setPhone(request.getPhone());

        Student updatedStudent = studentRepository.save(student);
        return mapToResponse(updatedStudent);
    }

    private String generateTempPassword(int length) {
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        SecureRandom random = new SecureRandom();
        StringBuilder sb = new StringBuilder(length);
        for (int i = 0; i < length; i++) {
            sb.append(chars.charAt(random.nextInt(chars.length())));
        }
        return sb.toString();
    }

    private StudentResponseDTO mapToResponse(Student student) {
        StudentResponseDTO dto = new StudentResponseDTO();
        dto.setId(student.getId());
        dto.setUserId(student.getUser().getId());
        dto.setUsername(student.getUser().getUsername());
        dto.setEmail(student.getUser().getEmail());
        dto.setStudentId(student.getStudentId());
        dto.setFullName(student.getFullName());
        dto.setDepartment(student.getDepartment());
        dto.setPhone(student.getPhone());
        dto.setIsActive(student.getUser().getIsActive());
        dto.setMustChangePassword(student.getUser().getMustChangePassword());
        dto.setCreatedAt(student.getUser().getCreatedAt());
        return dto;
    }
}
