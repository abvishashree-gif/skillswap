package com.skillswap.service;

import com.skillswap.dto.SessionRequest;
import com.skillswap.exception.ResourceNotFoundException;
import com.skillswap.model.LearningSession;
import com.skillswap.model.Student;
import com.skillswap.repository.ExchangeRequestRepository;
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
public class SessionService {

    private final SessionRepository sessionRepository;
    private final StudentRepository studentRepository;
    private final ExchangeRequestRepository exchangeRequestRepository;

    public SessionService(
            SessionRepository sessionRepository,
            StudentRepository studentRepository,
            ExchangeRequestRepository exchangeRequestRepository
    ) {
        this.sessionRepository = sessionRepository;
        this.studentRepository = studentRepository;
        this.exchangeRequestRepository = exchangeRequestRepository;
    }

    public LearningSession scheduleSession(String studentAId, SessionRequest request) {
        String studentBId = request.getStudentBId().trim();
        if (studentAId.equals(studentBId)) {
            throw new IllegalArgumentException("You cannot schedule a session with yourself.");
        }

        if (!studentRepository.existsById(studentBId)) {
            throw new ResourceNotFoundException("Partner student not found with id: " + studentBId);
        }

        boolean hasAcceptedExchange = exchangeRequestRepository
                .existsAcceptedBetweenStudents(studentAId, studentBId);
        if (!hasAcceptedExchange) {
            throw new AccessDeniedException(
                    "Sessions can only be scheduled after an exchange request between the two students is accepted."
            );
        }

        LearningSession session = new LearningSession();
        session.setStudentAId(studentAId);
        session.setStudentBId(studentBId);
        session.setSkillName(request.getSkillName().trim());
        session.setSessionDate(request.getSessionDate());
        session.setSessionTime(request.getSessionTime());
        session.setDescription(request.getDescription().trim());
        session.setSessionStatus(LearningSession.SessionStatus.SCHEDULED);
        session.setCreatedAt(Instant.now());
        session.setUpdatedAt(Instant.now());

        return sessionRepository.save(session);
    }

    public List<Map<String, Object>> getAllSessions(String studentId) {
        List<LearningSession> list = sessionRepository.findAllForStudent(studentId).stream()
                .sorted(Comparator.comparing(LearningSession::getSessionDate).reversed())
                .toList();
        return enrichSessions(list);
    }

    public List<Map<String, Object>> getUpcomingSessions(String studentId) {
        List<LearningSession> list = sessionRepository
                .findForStudentByStatus(studentId, LearningSession.SessionStatus.SCHEDULED)
                .stream()
                .sorted(Comparator.comparing(LearningSession::getSessionDate)
                        .thenComparing(LearningSession::getSessionTime))
                .toList();
        return enrichSessions(list);
    }

    public List<Map<String, Object>> getCompletedSessions(String studentId) {
        List<LearningSession> list = sessionRepository
                .findForStudentByStatus(studentId, LearningSession.SessionStatus.COMPLETED)
                .stream()
                .sorted(Comparator.comparing(LearningSession::getSessionDate).reversed())
                .toList();
        return enrichSessions(list);
    }

    public LearningSession updateSession(
            String authenticatedStudentId,
            String sessionId,
            SessionRequest request
    ) {
        LearningSession session = getById(sessionId);
        ensureParticipant(authenticatedStudentId, session);

        if (session.getSessionStatus() != LearningSession.SessionStatus.SCHEDULED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only scheduled sessions can be updated.");
        }

        session.setSkillName(request.getSkillName().trim());
        session.setSessionDate(request.getSessionDate());
        session.setSessionTime(request.getSessionTime());
        session.setDescription(request.getDescription().trim());
        session.setUpdatedAt(Instant.now());

        return sessionRepository.save(session);
    }

    public LearningSession completeSession(String authenticatedStudentId, String sessionId) {
        LearningSession session = getById(sessionId);
        ensureParticipant(authenticatedStudentId, session);

        if (session.getSessionStatus() != LearningSession.SessionStatus.SCHEDULED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only scheduled sessions can be marked completed.");
        }

        session.setSessionStatus(LearningSession.SessionStatus.COMPLETED);
        session.setUpdatedAt(Instant.now());
        return sessionRepository.save(session);
    }

    public LearningSession cancelSession(String authenticatedStudentId, String sessionId) {
        LearningSession session = getById(sessionId);
        ensureParticipant(authenticatedStudentId, session);

        if (session.getSessionStatus() != LearningSession.SessionStatus.SCHEDULED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only scheduled sessions can be cancelled.");
        }

        session.setSessionStatus(LearningSession.SessionStatus.CANCELLED);
        session.setUpdatedAt(Instant.now());
        return sessionRepository.save(session);
    }

    private LearningSession getById(String sessionId) {
        return sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Learning session not found with id: " + sessionId));
    }

    private void ensureParticipant(String studentId, LearningSession session) {
        if (!session.getStudentAId().equals(studentId) && !session.getStudentBId().equals(studentId)) {
            throw new AccessDeniedException("Only participants of this learning session can modify it.");
        }
    }

    private List<Map<String, Object>> enrichSessions(List<LearningSession> sessions) {
        Set<String> ids = sessions.stream()
                .flatMap(s -> Stream.of(s.getStudentAId(), s.getStudentBId()))
                .collect(Collectors.toSet());

        Map<String, Student> studentMap = studentRepository.findAllById(ids).stream()
                .collect(Collectors.toMap(Student::getId, Function.identity()));

        return sessions.stream().map(ses -> {
            Map<String, Object> dto = new LinkedHashMap<>();
            dto.put("id", ses.getId());
            dto.put("studentAId", ses.getStudentAId());
            dto.put("studentBId", ses.getStudentBId());
            dto.put("skillName", ses.getSkillName());
            dto.put("sessionDate", ses.getSessionDate());
            dto.put("sessionTime", ses.getSessionTime());
            dto.put("description", ses.getDescription());
            dto.put("sessionStatus", ses.getSessionStatus());
            dto.put("createdAt", ses.getCreatedAt());

            Student a = studentMap.get(ses.getStudentAId());
            Student b = studentMap.get(ses.getStudentBId());
            dto.put("studentAName", a != null ? a.getFullName() : "Unknown");
            dto.put("studentBName", b != null ? b.getFullName() : "Unknown");
            return dto;
        }).toList();
    }
}
