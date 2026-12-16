package com.skillswap.service;

import com.skillswap.dto.FeedbackRequest;
import com.skillswap.exception.ResourceNotFoundException;
import com.skillswap.model.Feedback;
import com.skillswap.model.LearningSession;
import com.skillswap.model.Student;
import com.skillswap.repository.FeedbackRepository;
import com.skillswap.repository.SessionRepository;
import com.skillswap.repository.StudentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Service
public class FeedbackService {

    private final FeedbackRepository feedbackRepository;
    private final SessionRepository sessionRepository;
    private final StudentRepository studentRepository;

    public FeedbackService(
            FeedbackRepository feedbackRepository,
            SessionRepository sessionRepository,
            StudentRepository studentRepository
    ) {
        this.feedbackRepository = feedbackRepository;
        this.sessionRepository = sessionRepository;
        this.studentRepository = studentRepository;
    }

    public Feedback submitFeedback(String reviewerStudentId, FeedbackRequest request) {
        LearningSession session = sessionRepository.findById(request.getSessionId().trim())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Learning session not found with id: " + request.getSessionId()));

        if (!session.getStudentAId().equals(reviewerStudentId)
                && !session.getStudentBId().equals(reviewerStudentId)) {
            throw new AccessDeniedException("Only participants of the session can submit feedback.");
        }

        if (session.getSessionStatus() != LearningSession.SessionStatus.COMPLETED) {
            throw new IllegalArgumentException("Feedback can only be submitted after the session is completed.");
        }

        if (feedbackRepository.existsBySessionIdAndReviewerStudentId(session.getId(), reviewerStudentId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "You have already submitted feedback for this session."
            );
        }

        String receiverStudentId = session.getStudentAId().equals(reviewerStudentId)
                ? session.getStudentBId()
                : session.getStudentAId();

        Feedback feedback = new Feedback();
        feedback.setSessionId(session.getId());
        feedback.setReviewerStudentId(reviewerStudentId);
        feedback.setReceiverStudentId(receiverStudentId);
        feedback.setRating(request.getRating());
        feedback.setComments(request.getComments().trim());
        feedback.setFeedbackDate(Instant.now());

        return feedbackRepository.save(feedback);
    }

    public List<Map<String, Object>> getFeedbackForStudent(String studentId) {
        if (!studentRepository.existsById(studentId)) {
            throw new ResourceNotFoundException("Student not found with id: " + studentId);
        }
        return enrichFeedback(feedbackRepository.findByReceiverStudentIdOrderByFeedbackDateDesc(studentId));
    }

    public List<Map<String, Object>> getMyFeedback(String studentId) {
        List<Feedback> received = feedbackRepository.findByReceiverStudentIdOrderByFeedbackDateDesc(studentId);
        List<Feedback> given = feedbackRepository.findByReviewerStudentIdOrderByFeedbackDateDesc(studentId);
        List<Feedback> combined = Stream.concat(received.stream(), given.stream())
                .collect(Collectors.toMap(Feedback::getId, Function.identity(), (a, b) -> a))
                .values()
                .stream()
                .sorted(Comparator.comparing(Feedback::getFeedbackDate).reversed())
                .toList();
        return enrichFeedback(combined);
    }

    private List<Map<String, Object>> enrichFeedback(List<Feedback> list) {
        Set<String> studentIds = list.stream()
                .flatMap(fb -> Stream.of(fb.getReviewerStudentId(), fb.getReceiverStudentId()))
                .collect(Collectors.toSet());
        Set<String> sessionIds = list.stream()
                .map(Feedback::getSessionId)
                .collect(Collectors.toSet());

        Map<String, Student> studentMap = studentRepository.findAllById(studentIds).stream()
                .collect(Collectors.toMap(Student::getId, Function.identity()));
        Map<String, LearningSession> sessionMap = sessionRepository.findAllById(sessionIds).stream()
                .collect(Collectors.toMap(LearningSession::getId, Function.identity()));

        return list.stream().map(fb -> {
            Map<String, Object> dto = new LinkedHashMap<>();
            dto.put("id", fb.getId());
            dto.put("sessionId", fb.getSessionId());
            dto.put("reviewerStudentId", fb.getReviewerStudentId());
            dto.put("receiverStudentId", fb.getReceiverStudentId());
            dto.put("rating", fb.getRating());
            dto.put("comments", fb.getComments());
            dto.put("feedbackDate", fb.getFeedbackDate());
            Student reviewer = studentMap.get(fb.getReviewerStudentId());
            Student receiver = studentMap.get(fb.getReceiverStudentId());
            LearningSession session = sessionMap.get(fb.getSessionId());
            dto.put("reviewerName", reviewer != null ? reviewer.getFullName() : "Student");
            dto.put("receiverName", receiver != null ? receiver.getFullName() : "Student");
            dto.put("skillName", session != null ? session.getSkillName() : "Skill Exchange");
            return dto;
        }).toList();
    }
}
