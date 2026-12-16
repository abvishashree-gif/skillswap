package com.skillswap.controller;

import com.skillswap.dto.SessionRequest;
import com.skillswap.model.LearningSession;
import com.skillswap.service.SessionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/sessions")
public class SessionController {

    private final SessionService sessionService;

    public SessionController(SessionService sessionService) {
        this.sessionService = sessionService;
    }

    @PostMapping
    public ResponseEntity<LearningSession> scheduleSession(
            Authentication authentication,
            @Valid @RequestBody SessionRequest request
    ) {
        LearningSession created = sessionService.scheduleSession(authentication.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAllSessions(Authentication authentication) {
        return ResponseEntity.ok(sessionService.getAllSessions(authentication.getName()));
    }

    @GetMapping("/upcoming")
    public ResponseEntity<List<Map<String, Object>>> getUpcomingSessions(Authentication authentication) {
        return ResponseEntity.ok(sessionService.getUpcomingSessions(authentication.getName()));
    }

    @GetMapping("/completed")
    public ResponseEntity<List<Map<String, Object>>> getCompletedSessions(Authentication authentication) {
        return ResponseEntity.ok(sessionService.getCompletedSessions(authentication.getName()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<LearningSession> updateSession(
            Authentication authentication,
            @PathVariable String id,
            @Valid @RequestBody SessionRequest request
    ) {
        return ResponseEntity.ok(sessionService.updateSession(authentication.getName(), id, request));
    }

    @PutMapping("/{id}/complete")
    public ResponseEntity<LearningSession> completeSession(
            Authentication authentication,
            @PathVariable String id
    ) {
        return ResponseEntity.ok(sessionService.completeSession(authentication.getName(), id));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<LearningSession> cancelSession(
            Authentication authentication,
            @PathVariable String id
    ) {
        return ResponseEntity.ok(sessionService.cancelSession(authentication.getName(), id));
    }
}
