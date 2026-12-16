package com.skillswap.controller;

import com.skillswap.dto.FeedbackRequest;
import com.skillswap.model.Feedback;
import com.skillswap.service.FeedbackService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/feedback")
public class FeedbackController {

    private final FeedbackService feedbackService;

    public FeedbackController(FeedbackService feedbackService) {
        this.feedbackService = feedbackService;
    }

    @PostMapping
    public ResponseEntity<Feedback> submitFeedback(
            Authentication authentication,
            @Valid @RequestBody FeedbackRequest request
    ) {
        Feedback created = feedbackService.submitFeedback(authentication.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/me")
    public ResponseEntity<List<Map<String, Object>>> getMyFeedback(Authentication authentication) {
        return ResponseEntity.ok(feedbackService.getMyFeedback(authentication.getName()));
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<Map<String, Object>>> getFeedbackForStudent(
            @PathVariable String studentId
    ) {
        return ResponseEntity.ok(feedbackService.getFeedbackForStudent(studentId));
    }
}
