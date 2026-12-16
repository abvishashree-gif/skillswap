package com.skillswap.dto;

import com.skillswap.model.Student;

public class AuthResponse {

    private String token;
    private String tokenType = "Bearer";
    private Student student;

    public AuthResponse() {
    }

    public AuthResponse(String token, Student student) {
        this.token = token;
        this.student = student;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getTokenType() {
        return tokenType;
    }

    public void setTokenType(String tokenType) {
        this.tokenType = tokenType;
    }

    public Student getStudent() {
        return student;
    }

    public void setStudent(Student student) {
        this.student = student;
    }
}
