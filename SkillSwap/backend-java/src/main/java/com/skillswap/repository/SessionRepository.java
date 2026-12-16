package com.skillswap.repository;

import com.skillswap.model.LearningSession;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.util.List;

public interface SessionRepository extends MongoRepository<LearningSession, String> {

    @Query("{ '$or': [ { 'studentAId': ?0 }, { 'studentBId': ?0 } ] }")
    List<LearningSession> findAllForStudent(String studentId);

    @Query("{ '$and': [ { '$or': [ { 'studentAId': ?0 }, { 'studentBId': ?0 } ] }, { 'sessionStatus': ?1 } ] }")
    List<LearningSession> findForStudentByStatus(String studentId, LearningSession.SessionStatus status);
}
