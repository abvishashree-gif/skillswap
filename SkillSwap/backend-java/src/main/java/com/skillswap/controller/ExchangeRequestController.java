package com.skillswap.controller;

import com.skillswap.dto.ExchangeRequestDto;
import com.skillswap.model.ExchangeRequest;
import com.skillswap.service.ExchangeRequestService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/requests")
public class ExchangeRequestController {

    private final ExchangeRequestService exchangeRequestService;

    public ExchangeRequestController(ExchangeRequestService exchangeRequestService) {
        this.exchangeRequestService = exchangeRequestService;
    }

    @PostMapping
    public ResponseEntity<ExchangeRequest> sendRequest(
            Authentication authentication,
            @Valid @RequestBody ExchangeRequestDto requestDto
    ) {
        ExchangeRequest created = exchangeRequestService.sendRequest(authentication.getName(), requestDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/sent")
    public ResponseEntity<List<Map<String, Object>>> getSentRequests(Authentication authentication) {
        return ResponseEntity.ok(exchangeRequestService.getSentRequests(authentication.getName()));
    }

    @GetMapping("/received")
    public ResponseEntity<List<Map<String, Object>>> getReceivedRequests(Authentication authentication) {
        return ResponseEntity.ok(exchangeRequestService.getReceivedRequests(authentication.getName()));
    }

    @GetMapping("/accepted")
    public ResponseEntity<List<Map<String, Object>>> getAcceptedRequests(Authentication authentication) {
        return ResponseEntity.ok(exchangeRequestService.getAcceptedRequests(authentication.getName()));
    }

    @PutMapping("/{id}/accept")
    public ResponseEntity<ExchangeRequest> acceptRequest(
            Authentication authentication,
            @PathVariable String id
    ) {
        return ResponseEntity.ok(exchangeRequestService.acceptRequest(authentication.getName(), id));
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<ExchangeRequest> rejectRequest(
            Authentication authentication,
            @PathVariable String id
    ) {
        return ResponseEntity.ok(exchangeRequestService.rejectRequest(authentication.getName(), id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ExchangeRequest> cancelRequest(
            Authentication authentication,
            @PathVariable String id
    ) {
        return ResponseEntity.ok(exchangeRequestService.cancelRequest(authentication.getName(), id));
    }
}
