package com.skillswap.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.CompoundIndexes;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "feedback")
@CompoundIndexes({
    @CompoundIndex(name = "uniq_session_reviewer", def = "{'sessionId': 1, 'reviewerStudentId': 1}", unique = true)
})
public class Feedback {

    @Id
    private String id;

    @Indexed
    private String sessionId;

    @Indexed
    private String reviewerStudentId;

    @Indexed
    private String receiverStudentId;

    private Integer rating;
    private String comments;
    private Instant feedbackDate;

    public Feedback() {
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getSessionId() {
        return sessionId;
    }

    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
    }

    public String getReviewerStudentId() {
        return reviewerStudentId;
    }

    public void setReviewerStudentId(String reviewerStudentId) {
        this.reviewerStudentId = reviewerStudentId;
    }

    public String getReceiverStudentId() {
        return receiverStudentId;
    }

    public void setReceiverStudentId(String receiverStudentId) {
        this.receiverStudentId = receiverStudentId;
    }

    public Integer getRating() {
        return rating;
    }

    public void setRating(Integer rating) {
        this.rating = rating;
    }

    public String getComments() {
        return comments;
    }

    public void setComments(String comments) {
        this.comments = comments;
    }

    public Instant getFeedbackDate() {
        return feedbackDate;
    }

    public void setFeedbackDate(Instant feedbackDate) {
        this.feedbackDate = feedbackDate;
    }
}
