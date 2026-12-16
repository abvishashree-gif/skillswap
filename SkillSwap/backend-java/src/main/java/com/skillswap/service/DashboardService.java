package com.skillswap.service;

import com.skillswap.model.ExchangeRequest;
import com.skillswap.model.LearningSession;
import com.skillswap.model.Skill;
import com.skillswap.repository.ExchangeRequestRepository;
import com.skillswap.repository.SessionRepository;
import com.skillswap.repository.SkillRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class DashboardService {

    private final SkillRepository skillRepository;
    private final ExchangeRequestRepository exchangeRequestRepository;
    private final SessionRepository sessionRepository;

    public DashboardService(
            SkillRepository skillRepository,
            ExchangeRequestRepository exchangeRequestRepository,
            SessionRepository sessionRepository
    ) {
        this.skillRepository = skillRepository;
        this.exchangeRequestRepository = exchangeRequestRepository;
        this.sessionRepository = sessionRepository;
    }

    public Map<String, Object> getDashboardStats(String studentId) {
        long totalSkillsAdded = skillRepository.countByStudentId(studentId);
        long totalSentRequests = exchangeRequestRepository.countBySenderStudentId(studentId);
        long totalReceivedRequests = exchangeRequestRepository.countByReceiverStudentId(studentId);

        long acceptedRequests = exchangeRequestRepository
                .countBySenderStudentIdAndRequestStatusOrReceiverStudentIdAndRequestStatus(
                        studentId,
                        ExchangeRequest.RequestStatus.ACCEPTED,
                        studentId,
                        ExchangeRequest.RequestStatus.ACCEPTED
                );

        long pendingRequests = exchangeRequestRepository
                .countBySenderStudentIdAndRequestStatusOrReceiverStudentIdAndRequestStatus(
                        studentId,
                        ExchangeRequest.RequestStatus.PENDING,
                        studentId,
                        ExchangeRequest.RequestStatus.PENDING
                );

        List<LearningSession> allSessions = sessionRepository.findAllForStudent(studentId);
        long upcomingSessions = allSessions.stream()
                .filter(s -> s.getSessionStatus() == LearningSession.SessionStatus.SCHEDULED)
                .count();
        long completedSessions = allSessions.stream()
                .filter(s -> s.getSessionStatus() == LearningSession.SessionStatus.COMPLETED)
                .count();

        List<Map<String, Object>> recentActivities = buildRecentActivities(studentId, allSessions);

        Map<String, Object> dashboard = new LinkedHashMap<>();
        dashboard.put("totalSkillsAdded", totalSkillsAdded);
        dashboard.put("totalSentRequests", totalSentRequests);
        dashboard.put("totalReceivedRequests", totalReceivedRequests);
        dashboard.put("acceptedRequests", acceptedRequests);
        dashboard.put("pendingRequests", pendingRequests);
        dashboard.put("upcomingSessions", upcomingSessions);
        dashboard.put("completedSessions", completedSessions);
        dashboard.put("recentActivities", recentActivities);
        return dashboard;
    }

    private List<Map<String, Object>> buildRecentActivities(
            String studentId,
            List<LearningSession> sessions
    ) {
        List<Map<String, Object>> activities = new ArrayList<>();

        for (Skill skill : skillRepository.findByStudentIdOrderByCreatedAtDesc(studentId)) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("type", "SKILL");
            item.put("description", "Added skill " + skill.getSkillName() + " (" + skill.getSkillType() + ")");
            item.put("timestamp", skill.getCreatedAt() != null ? skill.getCreatedAt() : Instant.EPOCH);
            activities.add(item);
        }

        for (ExchangeRequest req : exchangeRequestRepository.findBySenderStudentIdOrderByRequestDateDesc(studentId)) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("type", "REQUEST");
            item.put("description", "Sent exchange request for " + req.getSkillRequested() + " [" + req.getRequestStatus() + "]");
            item.put("timestamp", req.getRequestDate() != null ? req.getRequestDate() : Instant.EPOCH);
            activities.add(item);
        }

        for (ExchangeRequest req : exchangeRequestRepository.findByReceiverStudentIdOrderByRequestDateDesc(studentId)) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("type", "REQUEST");
            item.put("description", "Received exchange request for " + req.getSkillRequested() + " [" + req.getRequestStatus() + "]");
            item.put("timestamp", req.getRequestDate() != null ? req.getRequestDate() : Instant.EPOCH);
            activities.add(item);
        }

        for (LearningSession ses : sessions) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("type", "SESSION");
            item.put("description", "Learning session for " + ses.getSkillName() + " [" + ses.getSessionStatus() + "]");
            item.put("timestamp", ses.getCreatedAt() != null ? ses.getCreatedAt() : Instant.EPOCH);
            activities.add(item);
        }

        return activities.stream()
                .sorted(Comparator.comparing((Map<String, Object> m) -> (Instant) m.get("timestamp")).reversed())
                .limit(10)
                .toList();
    }
}
