package com.skillswap.repository;

import com.skillswap.model.ExchangeRequest;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.util.List;

public interface ExchangeRequestRepository extends MongoRepository<ExchangeRequest, String> {

    List<ExchangeRequest> findBySenderStudentIdOrderByRequestDateDesc(String senderStudentId);

    List<ExchangeRequest> findByReceiverStudentIdOrderByRequestDateDesc(String receiverStudentId);

    @Query("{ '$and': [ { '$or': [ { 'senderStudentId': ?0 }, { 'receiverStudentId': ?0 } ] }, { 'requestStatus': 'ACCEPTED' } ] }")
    List<ExchangeRequest> findAcceptedForStudent(String studentId);

    @Query(value = "{ '$and': [ { '$or': [ { 'senderStudentId': ?0, 'receiverStudentId': ?1 }, { 'senderStudentId': ?1, 'receiverStudentId': ?0 } ] }, { 'requestStatus': 'ACCEPTED' } ] }", exists = true)
    boolean existsAcceptedBetweenStudents(String studentAId, String studentBId);

    boolean existsBySenderStudentIdAndReceiverStudentIdAndSkillRequestedIgnoreCaseAndRequestStatusIn(
            String senderStudentId,
            String receiverStudentId,
            String skillRequested,
            List<ExchangeRequest.RequestStatus> statuses
    );

    long countBySenderStudentId(String senderStudentId);

    long countByReceiverStudentId(String receiverStudentId);

    long countBySenderStudentIdAndRequestStatusOrReceiverStudentIdAndRequestStatus(
            String senderId,
            ExchangeRequest.RequestStatus senderStatus,
            String receiverId,
            ExchangeRequest.RequestStatus receiverStatus
    );
}
