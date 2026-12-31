package com.library.backend.service;

import com.library.backend.dto.auth.ChangePasswordRequest;
import com.library.backend.dto.auth.LoginRequest;
import com.library.backend.dto.auth.LoginResponse;
import com.library.backend.dto.auth.UserProfileResponse;
import com.library.backend.entity.Student;
import com.library.backend.entity.User;
import com.library.backend.entity.enums.Role;
import com.library.backend.exception.BusinessRuleException;
import com.library.backend.repository.StudentRepository;
import com.library.backend.repository.UserRepository;
import com.library.backend.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            StudentRepository studentRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        String identifier = request.username().trim();
        User user = userRepository.findByUsername(identifier)
                .or(() -> userRepository.findByEmailIgnoreCase(identifier))
                .orElseThrow(() -> new BusinessRuleException(HttpStatus.UNAUTHORIZED, "Invalid username or password"));

        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new BusinessRuleException(HttpStatus.UNAUTHORIZED, "Invalid username or password");
        }

        if (!Boolean.TRUE.equals(user.getIsActive())) {
            throw new BusinessRuleException(HttpStatus.FORBIDDEN, "Your account has been deactivated. Contact the librarian.");
        }

        String token = jwtService.generateToken(user);
        return new LoginResponse(token, buildProfile(user));
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getProfile(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new BusinessRuleException(HttpStatus.NOT_FOUND, "User not found"));
        return buildProfile(user);
    }

    @Transactional
    public UserProfileResponse changePassword(String username, ChangePasswordRequest request) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new BusinessRuleException(HttpStatus.NOT_FOUND, "User not found"));

        if (!passwordEncoder.matches(request.currentPassword(), user.getPassword())) {
            throw new BusinessRuleException(HttpStatus.BAD_REQUEST, "Current password is incorrect");
        }
        if (request.currentPassword().equals(request.newPassword())) {
            throw new BusinessRuleException(HttpStatus.BAD_REQUEST, "New password must be different from your current password");
        }

        user.setPassword(passwordEncoder.encode(request.newPassword()));
        user.setMustChangePassword(false);
        userRepository.save(user);
        return buildProfile(user);
    }

    private UserProfileResponse buildProfile(User user) {
        String fullName = user.getRole() == Role.LIBRARIAN ? "Head Librarian" : user.getUsername();
        String studentId = null;
        String department = null;

        if (user.getRole() == Role.STUDENT) {
            Student student = studentRepository.findByUserId(user.getId()).orElse(null);
            if (student != null) {
                fullName = student.getFullName();
                studentId = student.getStudentId();
                department = student.getDepartment();
            }
        }

        return new UserProfileResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getRole().name(),
                fullName,
                studentId,
                department,
                Boolean.TRUE.equals(user.getMustChangePassword()),
                Boolean.TRUE.equals(user.getIsActive())
        );
    }
}
