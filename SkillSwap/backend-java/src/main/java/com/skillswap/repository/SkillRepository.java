package com.skillswap.repository;

import com.skillswap.model.Skill;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface SkillRepository extends MongoRepository<Skill, String> {
    List<Skill> findByStudentIdOrderByCreatedAtDesc(String studentId);
    List<Skill> findBySkillTypeOrderByCreatedAtDesc(Skill.SkillType skillType);
    List<Skill> findBySkillTypeAndStudentIdNot(Skill.SkillType skillType, String studentId);
    long countByStudentId(String studentId);
}
