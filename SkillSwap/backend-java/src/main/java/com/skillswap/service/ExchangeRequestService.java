package com.skillswap.service;

import com.skillswap.dto.ExchangeRequestDto;
import com.skillswap.exception.ResourceNotFoundException;
import com.skillswap.model.ExchangeRequest;
import com.skillswap.model.Student;
import com.skillswap.repository.ExchangeRequestRepository;
import com.skillswap.repository.StudentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Service
public class ExchangeRequestService {

    private final ExchangeRequestRepository exchangeRequestRepository;
    private final StudentRepository studentRepository;

    public ExchangeRequestService(
            ExchangeRequestRepository exchangeRequestRepository,
            StudentRepository studentRepository
    ) {
        this.exchangeRequestRepository = exchangeRequestRepository;
        this.studentRepository = studentRepository;
    }

    public ExchangeRequest sendRequest(String senderStudentId, ExchangeRequestDto dto) {
        String receiverId = dto.getReceiverStudentId().trim();
        if (senderStudentId.equals(receiverId)) {
            throw new IllegalArgumentException("You cannot send a skill exchange request to yourself.");
        }

        if (!studentRepository.existsById(receiverId)) {
            throw new ResourceNotFoundException("Receiver student not found with id: " + receiverId);
        }

        String skillRequested = dto.getSkillRequested().trim();
        boolean duplicateActive = exchangeRequestRepository
                .existsBySenderStudentIdAndReceiverStudentIdAndSkillRequestedIgnoreCaseAndRequestStatusIn(
                        senderStudentId,
                        receiverId,
                        skillRequested,
                        List.of(ExchangeRequest.RequestStatus.PENDING, ExchangeRequest.RequestStatus.ACCEPTED)
                );

        if (duplicateActive) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "An active exchange request for this skill with this student already exists."
            );
        }

        ExchangeRequest req = new ExchangeRequest();
        req.setSenderStudentId(senderStudentId);
        req.setReceiverStudentId(receiverId);
        req.setSkillOffered(dto.getSkillOffered().trim());
        req.setSkillRequested(skillRequested);
        req.setMessage(dto.getMessage() != null ? dto.getMessage().trim() : "");
        req.setRequestDate(Instant.now());
        req.setUpdatedAt(Instant.now());
        req.setRequestStatus(ExchangeRequest.RequestStatus.PENDING);

        return exchangeRequestRepository.save(req);
    }

    public List<Map<String, Object>> getSentRequests(String studentId) {
        return enrichRequests(exchangeRequestRepository.findBySenderStudentIdOrderByRequestDateDesc(studentId));
    }

    public List<Map<String, Object>> getReceivedRequests(String studentId) {
        return enrichRequests(exchangeRequestRepository.findByReceiverStudentIdOrderByRequestDateDesc(studentId));
    }

    public List<Map<String, Object>> getAcceptedRequests(String studentId) {
        return enrichRequests(exchangeRequestRepository.findAcceptedForStudent(studentId));
    }

    public ExchangeRequest acceptRequest(String authenticatedStudentId, String requestId) {
        ExchangeRequest req = getById(requestId);
        if (!req.getReceiverStudentId().equals(authenticatedStudentId)) {
            throw new AccessDeniedException("Only the receiving student can accept this request.");
        }
        if (req.getRequestStatus() != ExchangeRequest.RequestStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only pending requests can be accepted.");
        }
        req.setRequestStatus(ExchangeRequest.RequestStatus.ACCEPTED);
        req.setUpdatedAt(Instant.now());
        return exchangeRequestRepository.save(req);
    }

    public ExchangeRequest rejectRequest(String authenticatedStudentId, String requestId) {
        ExchangeRequest req = getById(requestId);
        if (!req.getReceiverStudentId().equals(authenticatedStudentId)) {
            throw new AccessDeniedException("Only the receiving student can reject this request.");
        }
        if (req.getRequestStatus() != ExchangeRequest.RequestStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only pending requests can be rejected.");
        }
        req.setRequestStatus(ExchangeRequest.RequestStatus.REJECTED);
        req.setUpdatedAt(Instant.now());
        return exchangeRequestRepository.save(req);
    }

    public ExchangeRequest cancelRequest(String authenticatedStudentId, String requestId) {
        ExchangeRequest req = getById(requestId);
        if (!req.getSenderStudentId().equals(authenticatedStudentId)) {
            throw new AccessDeniedException("Only the sender can cancel this exchange request.");
        }
        if (req.getRequestStatus() != ExchangeRequest.RequestStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only pending requests can be cancelled.");
        }
        req.setRequestStatus(ExchangeRequest.RequestStatus.CANCELLED);
        req.setUpdatedAt(Instant.now());
        return exchangeRequestRepository.save(req);
    }

    private ExchangeRequest getById(String id) {
        return exchangeRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Exchange request not found with id: " + id));
    }

    private List<Map<String, Object>> enrichRequests(List<ExchangeRequest> items) {
        Set<String> ids = items.stream()
                .flatMap(r -> Stream.of(r.getSenderStudentId(), r.getReceiverStudentId()))
                .collect(Collectors.toSet());

        Map<String, Student> studentMap = studentRepository.findAllById(ids).stream()
                .collect(Collectors.toMap(Student::getId, Function.identity()));

        return items.stream().map(req -> {
            Map<String, Object> dto = new LinkedHashMap<>();
            dto.put("id", req.getId());
            dto.put("senderStudentId", req.getSenderStudentId());
            dto.put("receiverStudentId", req.getReceiverStudentId());
            dto.put("skillOffered", req.getSkillOffered());
            dto.put("skillRequested", req.getSkillRequested());
            dto.put("message", req.getMessage());
            dto.put("requestDate", req.getRequestDate());
            dto.put("requestStatus", req.getRequestStatus());

            Student sender = studentMap.get(req.getSenderStudentId());
            Student receiver = studentMap.get(req.getReceiverStudentId());
            dto.put("senderName", sender != null ? sender.getFullName() : "Unknown");
            dto.put("senderDepartment", sender != null ? sender.getDepartment() : "");
            dto.put("receiverName", receiver != null ? receiver.getFullName() : "Unknown");
            dto.put("receiverDepartment", receiver != null ? receiver.getDepartment() : "");
            return dto;
        }).toList();
    }
}
