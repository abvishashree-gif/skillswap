package com.skillswap.service;

import com.skillswap.dto.AuthResponse;
import com.skillswap.dto.LoginRequest;
import com.skillswap.dto.RegisterRequest;
import com.skillswap.exception.ResourceNotFoundException;
import com.skillswap.model.Student;
import com.skillswap.repository.StudentRepository;
import com.skillswap.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;

@Service
public class AuthService {

    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            StudentRepository studentRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.studentRepository = studentRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        String normalizedStudentId = request.getStudentId().trim().toUpperCase();

        if (studentRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }
        if (studentRepository.existsByStudentIdIgnoreCase(normalizedStudentId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This Student ID is already registered.");
        }

        Student student = new Student();
        student.setFullName(request.getFullName().trim());
        student.setStudentId(normalizedStudentId);
        student.setEmail(normalizedEmail);
        student.setDepartment(request.getDepartment().trim());
        student.setYearOfStudy(request.getYearOfStudy().trim());
        student.setPassword(passwordEncoder.encode(request.getPassword()));
        student.setBio("");
        student.setProfilePictureUrl("");
        student.setCreatedAt(Instant.now());
        student.setUpdatedAt(Instant.now());

        Student saved = studentRepository.save(student);
        String token = jwtService.generateToken(saved.getId(), saved.getEmail());
        return new AuthResponse(token, saved);
    }

    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        Student student = studentRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password."));

        if (!passwordEncoder.matches(request.getPassword(), student.getPassword())) {
            throw new BadCredentialsException("Invalid email or password.");
        }

        String token = jwtService.generateToken(student.getId(), student.getEmail());
        return new AuthResponse(token, student);
    }

    public Student getCurrentStudent(String studentMongoId) {
        return studentRepository.findById(studentMongoId)
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated student not found."));
    }
}
