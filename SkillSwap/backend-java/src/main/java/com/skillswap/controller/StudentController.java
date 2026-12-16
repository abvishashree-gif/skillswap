package com.skillswap.controller;

import com.skillswap.model.Student;
import com.skillswap.service.StudentService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> myProfile(Authentication authentication) {
        return ResponseEntity.ok(studentService.getStudentProfile(authentication.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> studentById(@PathVariable String id) {
        return ResponseEntity.ok(studentService.getStudentProfile(id));
    }

    @PutMapping("/me")
    public ResponseEntity<Student> updateProfile(
            Authentication authentication,
            @Valid @RequestBody ProfileUpdateBody body
    ) {
        Student saved = studentService.updateMyProfile(
                authentication.getName(),
                body.getFullName(),
                body.getEmail(),
                body.getDepartment(),
                body.getYearOfStudy(),
                body.getBio(),
                body.getProfilePictureUrl()
        );
        return ResponseEntity.ok(saved);
    }

    public static class ProfileUpdateBody {
        @Size(min = 2, max = 100)
        private String fullName;
        @Email(message = "Please provide a valid email address")
        private String email;
        private String department;
        private String yearOfStudy;
        @Size(max = 500)
        private String bio;
        private String profilePictureUrl;

        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getDepartment() { return department; }
        public void setDepartment(String department) { this.department = department; }
        public String getYearOfStudy() { return yearOfStudy; }
        public void setYearOfStudy(String yearOfStudy) { this.yearOfStudy = yearOfStudy; }
        public String getBio() { return bio; }
        public void setBio(String bio) { this.bio = bio; }
        public String getProfilePictureUrl() { return profilePictureUrl; }
        public void setProfilePictureUrl(String profilePictureUrl) { this.profilePictureUrl = profilePictureUrl; }
    }
}
