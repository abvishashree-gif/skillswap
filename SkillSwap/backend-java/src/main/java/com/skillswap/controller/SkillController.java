package com.skillswap.controller;

import com.skillswap.dto.SkillRequest;
import com.skillswap.model.Skill;
import com.skillswap.service.SkillService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/skills")
public class SkillController {

    private final SkillService skillService;

    public SkillController(SkillService skillService) {
        this.skillService = skillService;
    }

    @PostMapping
    public ResponseEntity<Skill> addSkill(
            Authentication authentication,
            @Valid @RequestBody SkillRequest request
    ) {
        Skill created = skillService.addSkill(authentication.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping
    public ResponseEntity<List<Skill>> getSkills(
            @RequestParam(required = false) String studentId
    ) {
        return ResponseEntity.ok(skillService.getSkills(studentId));
    }

    @GetMapping("/search")
    public ResponseEntity<List<Map<String, Object>>> searchSkills(
            Authentication authentication,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String level,
            @RequestParam(required = false) String type
    ) {
        Skill.SkillType skillType = null;
        if (type != null && !type.isBlank()) {
            try {
                skillType = Skill.SkillType.valueOf(type.trim().toUpperCase());
            } catch (IllegalArgumentException ex) {
                throw new IllegalArgumentException("Invalid type filter. Use TEACH or LEARN.");
            }
        }
        return ResponseEntity.ok(
                skillService.searchSkills(authentication.getName(), keyword, category, level, skillType)
        );
    }

    @GetMapping("/teach")
    public ResponseEntity<List<Map<String, Object>>> searchTeachSkills(
            Authentication authentication,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String level
    ) {
        return ResponseEntity.ok(
                skillService.searchSkills(authentication.getName(), keyword, category, level, Skill.SkillType.TEACH)
        );
    }

    @GetMapping("/learn")
    public ResponseEntity<List<Map<String, Object>>> searchLearnSkills(
            Authentication authentication,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String level
    ) {
        return ResponseEntity.ok(
                skillService.searchSkills(authentication.getName(), keyword, category, level, Skill.SkillType.LEARN)
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<Skill> getSkillById(@PathVariable String id) {
        return ResponseEntity.ok(skillService.getSkillById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Skill> updateSkill(
            Authentication authentication,
            @PathVariable String id,
            @Valid @RequestBody SkillRequest request
    ) {
        return ResponseEntity.ok(skillService.updateSkill(authentication.getName(), id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteSkill(
            Authentication authentication,
            @PathVariable String id
    ) {
        skillService.deleteSkill(authentication.getName(), id);
        return ResponseEntity.ok(Map.of("message", "Skill deleted successfully."));
    }
}
