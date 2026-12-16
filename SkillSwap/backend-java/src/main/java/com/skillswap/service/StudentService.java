package com.skillswap.service;

import com.skillswap.exception.ResourceNotFoundException;
import com.skillswap.model.Skill;
import com.skillswap.model.Student;
import com.skillswap.repository.SkillRepository;
import com.skillswap.repository.StudentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final SkillRepository skillRepository;

    public StudentService(StudentRepository studentRepository, SkillRepository skillRepository) {
        this.studentRepository = studentRepository;
        this.skillRepository = skillRepository;
    }

    public Map<String, Object> getStudentProfile(String studentMongoId) {
        Student student = studentRepository.findById(studentMongoId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + studentMongoId));

        List<Skill> skills = skillRepository.findByStudentIdOrderByCreatedAtDesc(student.getId());
        List<Skill> teachSkills = skills.stream()
                .filter(s -> s.getSkillType() == Skill.SkillType.TEACH)
                .toList();
        List<Skill> learnSkills = skills.stream()
                .filter(s -> s.getSkillType() == Skill.SkillType.LEARN)
                .toList();

        Map<String, Object> profile = new LinkedHashMap<>();
        profile.put("id", student.getId());
        profile.put("studentId", student.getStudentId());
        profile.put("fullName", student.getFullName());
        profile.put("email", student.getEmail());
        profile.put("department", student.getDepartment());
        profile.put("yearOfStudy", student.getYearOfStudy());
        profile.put("bio", student.getBio());
        profile.put("profilePictureUrl", student.getProfilePictureUrl());
        profile.put("teachSkills", teachSkills);
        profile.put("learnSkills", learnSkills);
        profile.put("createdAt", student.getCreatedAt());
        profile.put("updatedAt", student.getUpdatedAt());
        return profile;
    }

    public Student updateMyProfile(
            String studentMongoId,
            String fullName,
            String email,
            String department,
            String yearOfStudy,
            String bio,
            String profilePictureUrl
    ) {
        Student student = studentRepository.findById(studentMongoId)
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated student not found."));

        if (fullName != null && !fullName.isBlank()) {
            student.setFullName(fullName.trim());
        }
        if (email != null && !email.isBlank()) {
            String normalizedEmail = email.trim().toLowerCase();
            if (!normalizedEmail.equalsIgnoreCase(student.getEmail())
                    && studentRepository.existsByEmailIgnoreCase(normalizedEmail)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "This email is already in use by another student.");
            }
            student.setEmail(normalizedEmail);
        }
        if (department != null && !department.isBlank()) {
            student.setDepartment(department.trim());
        }
        if (yearOfStudy != null && !yearOfStudy.isBlank()) {
            student.setYearOfStudy(yearOfStudy.trim());
        }
        if (bio != null) {
            student.setBio(bio.trim());
        }
        if (profilePictureUrl != null) {
            student.setProfilePictureUrl(profilePictureUrl.trim());
        }
        student.setUpdatedAt(Instant.now());

        return studentRepository.save(student);
    }
}
