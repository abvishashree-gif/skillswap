package com.skillswap.repository;

import com.skillswap.model.Feedback;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface FeedbackRepository extends MongoRepository<Feedback, String> {
    List<Feedback> findByReceiverStudentIdOrderByFeedbackDateDesc(String receiverStudentId);
    List<Feedback> findByReviewerStudentIdOrderByFeedbackDateDesc(String reviewerStudentId);
    boolean existsBySessionIdAndReviewerStudentId(String sessionId, String reviewerStudentId);
}
