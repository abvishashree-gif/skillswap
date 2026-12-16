package com.skillswap.service;

import com.skillswap.dto.SkillRequest;
import com.skillswap.exception.ResourceNotFoundException;
import com.skillswap.model.Skill;
import com.skillswap.model.Student;
import com.skillswap.repository.SkillRepository;
import com.skillswap.repository.StudentRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class SkillService {

    private final SkillRepository skillRepository;
    private final StudentRepository studentRepository;

    public SkillService(SkillRepository skillRepository, StudentRepository studentRepository) {
        this.skillRepository = skillRepository;
        this.studentRepository = studentRepository;
    }

    public Skill addSkill(String studentMongoId, SkillRequest request) {
        Skill.SkillLevel level = parseSkillLevel(request.getSkillLevel());
        Skill.SkillType type = parseSkillType(request.getSkillType());

        Skill skill = new Skill();
        skill.setStudentId(studentMongoId);
        skill.setSkillName(request.getSkillName().trim());
        skill.setSkillCategory(request.getSkillCategory().trim());
        skill.setSkillLevel(level);
        skill.setDescription(request.getDescription().trim());
        skill.setSkillType(type);
        skill.setCreatedAt(Instant.now());
        skill.setUpdatedAt(Instant.now());

        return skillRepository.save(skill);
    }

    public List<Skill> getSkills(String studentIdFilter) {
        if (studentIdFilter != null && !studentIdFilter.isBlank()) {
            return skillRepository.findByStudentIdOrderByCreatedAtDesc(studentIdFilter.trim());
        }
        return skillRepository.findAll();
    }

    public Skill getSkillById(String skillId) {
        return skillRepository.findById(skillId)
                .orElseThrow(() -> new ResourceNotFoundException("Skill not found with id: " + skillId));
    }

    public Skill updateSkill(String authenticatedStudentId, String skillId, SkillRequest request) {
        Skill skill = getSkillById(skillId);
        if (!skill.getStudentId().equals(authenticatedStudentId)) {
            throw new AccessDeniedException("You can only edit your own skills.");
        }

        skill.setSkillName(request.getSkillName().trim());
        skill.setSkillCategory(request.getSkillCategory().trim());
        skill.setSkillLevel(parseSkillLevel(request.getSkillLevel()));
        skill.setDescription(request.getDescription().trim());
        skill.setSkillType(parseSkillType(request.getSkillType()));
        skill.setUpdatedAt(Instant.now());

        return skillRepository.save(skill);
    }

    public void deleteSkill(String authenticatedStudentId, String skillId) {
        Skill skill = getSkillById(skillId);
        if (!skill.getStudentId().equals(authenticatedStudentId)) {
            throw new AccessDeniedException("You can only delete your own skills.");
        }
        skillRepository.delete(skill);
    }

    public List<Map<String, Object>> searchSkills(
            String authenticatedStudentId,
            String keyword,
            String category,
            String levelParam,
            Skill.SkillType typeFilter
    ) {
        Skill.SkillLevel levelFilter = (levelParam != null && !levelParam.isBlank())
                ? parseSkillLevel(levelParam)
                : null;

        String normalizedKeyword = keyword != null ? keyword.trim().toLowerCase() : "";
        String normalizedCategory = category != null ? category.trim().toLowerCase() : "";

        List<Skill> matchingSkills = skillRepository.findAll().stream()
                // Exclude currently logged-in student from search results
                .filter(skill -> !skill.getStudentId().equals(authenticatedStudentId))
                .filter(skill -> typeFilter == null || skill.getSkillType() == typeFilter)
                .filter(skill -> levelFilter == null || skill.getSkillLevel() == levelFilter)
                .filter(skill -> normalizedCategory.isEmpty()
                        || skill.getSkillCategory().toLowerCase().equals(normalizedCategory))
                .filter(skill -> normalizedKeyword.isEmpty()
                        || skill.getSkillName().toLowerCase().contains(normalizedKeyword)
                        || skill.getDescription().toLowerCase().contains(normalizedKeyword))
                .toList();

        List<String> studentIds = matchingSkills.stream()
                .map(Skill::getStudentId)
                .distinct()
                .toList();

        Map<String, Student> studentMap = studentRepository.findAllById(studentIds).stream()
                .collect(Collectors.toMap(Student::getId, Function.identity()));

        return matchingSkills.stream()
                .map(skill -> {
                    Student owner = studentMap.get(skill.getStudentId());
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("id", skill.getId());
                    item.put("skillName", skill.getSkillName());
                    item.put("skillCategory", skill.getSkillCategory());
                    item.put("skillLevel", skill.getSkillLevel());
                    item.put("description", skill.getDescription());
                    item.put("skillType", skill.getSkillType());
                    item.put("createdAt", skill.getCreatedAt());

                    if (owner != null) {
                        Map<String, Object> studentSummary = new LinkedHashMap<>();
                        studentSummary.put("id", owner.getId());
                        studentSummary.put("studentId", owner.getStudentId());
                        studentSummary.put("fullName", owner.getFullName());
                        studentSummary.put("department", owner.getDepartment());
                        studentSummary.put("yearOfStudy", owner.getYearOfStudy());
                        studentSummary.put("bio", owner.getBio());
                        studentSummary.put("profilePictureUrl", owner.getProfilePictureUrl());
                        item.put("student", studentSummary);
                    }
                    return item;
                })
                .toList();
    }

    private Skill.SkillLevel parseSkillLevel(String value) {
        try {
            return Skill.SkillLevel.valueOf(value.trim().toUpperCase());
        } catch (Exception ex) {
            throw new IllegalArgumentException("Invalid skill level. Must be BEGINNER, INTERMEDIATE, or ADVANCED.");
        }
    }

    private Skill.SkillType parseSkillType(String value) {
        try {
            return Skill.SkillType.valueOf(value.trim().toUpperCase());
        } catch (Exception ex) {
            throw new IllegalArgumentException("Invalid skill type. Must be TEACH or LEARN.");
        }
    }
}
