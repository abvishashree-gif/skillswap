package com.skillswap.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class ExchangeRequestDto {

    @NotBlank(message = "Receiver student ID is required")
    private String receiverStudentId;

    @NotBlank(message = "Skill offered is required")
    private String skillOffered;

    @NotBlank(message = "Skill requested is required")
    private String skillRequested;

    @Size(max = 500, message = "Message cannot exceed 500 characters")
    private String message;

    public String getReceiverStudentId() {
        return receiverStudentId;
    }

    public void setReceiverStudentId(String receiverStudentId) {
        this.receiverStudentId = receiverStudentId;
    }

    public String getSkillOffered() {
        return skillOffered;
    }

    public void setSkillOffered(String skillOffered) {
        this.skillOffered = skillOffered;
    }

    public String getSkillRequested() {
        return skillRequested;
    }

    public void setSkillRequested(String skillRequested) {
        this.skillRequested = skillRequested;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
