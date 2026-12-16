package com.skillswap.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;

@Document(collection = "learning_sessions")
public class LearningSession {

    public enum SessionStatus {
        SCHEDULED,
        COMPLETED,
        CANCELLED
    }

    @Id
    private String id;

    @Indexed
    private String studentAId;

    @Indexed
    private String studentBId;

    private String skillName;
    private LocalDate sessionDate;
    private LocalTime sessionTime;
    private String description;

    @Indexed
    private SessionStatus sessionStatus;

    private Instant createdAt;
    private Instant updatedAt;

    public LearningSession() {
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getStudentAId() {
        return studentAId;
    }

    public void setStudentAId(String studentAId) {
        this.studentAId = studentAId;
    }

    public String getStudentBId() {
        return studentBId;
    }

    public void setStudentBId(String studentBId) {
        this.studentBId = studentBId;
    }

    public String getSkillName() {
        return skillName;
    }

    public void setSkillName(String skillName) {
        this.skillName = skillName;
    }

    public LocalDate getSessionDate() {
        return sessionDate;
    }

    public void setSessionDate(LocalDate sessionDate) {
        this.sessionDate = sessionDate;
    }

    public LocalTime getSessionTime() {
        return sessionTime;
    }

    public void setSessionTime(LocalTime sessionTime) {
        this.sessionTime = sessionTime;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public SessionStatus getSessionStatus() {
        return sessionStatus;
    }

    public void setSessionStatus(SessionStatus sessionStatus) {
        this.sessionStatus = sessionStatus;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }
}
