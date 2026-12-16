package com.skillswap.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.CompoundIndexes;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "exchange_requests")
@CompoundIndexes({
    @CompoundIndex(name = "idx_sender_receiver_status", def = "{'senderStudentId': 1, 'receiverStudentId': 1, 'requestStatus': 1}")
})
public class ExchangeRequest {

    public enum RequestStatus {
        PENDING,
        ACCEPTED,
        REJECTED,
        CANCELLED
    }

    @Id
    private String id;

    @Indexed
    private String senderStudentId;

    @Indexed
    private String receiverStudentId;

    private String skillOffered;
    private String skillRequested;
    private String message;
    private Instant requestDate;

    @Indexed
    private RequestStatus requestStatus;

    private Instant updatedAt;

    public ExchangeRequest() {
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getSenderStudentId() {
        return senderStudentId;
    }

    public void setSenderStudentId(String senderStudentId) {
        this.senderStudentId = senderStudentId;
    }

    public String getReceiverStudentId() {
        return receiverStudentId;
    }

    public void setReceiverStudentId(String receiverStudentId) {
        this.receiverStudentId = receiverStudentId;
    }

    public String getSkillOffered() {
        return skillOffered;
    }

    public void setSkillOffered(String skillOffered) {
        this.skillOffered = skillOffered;
    }

    public String getSkillRequested() {
        return skillRequested;
    }

    public void setSkillRequested(String skillRequested) {
        this.skillRequested = skillRequested;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public Instant getRequestDate() {
        return requestDate;
    }

    public void setRequestDate(Instant requestDate) {
        this.requestDate = requestDate;
    }

    public RequestStatus getRequestStatus() {
        return requestStatus;
    }

    public void setRequestStatus(RequestStatus requestStatus) {
        this.requestStatus = requestStatus;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }
}
