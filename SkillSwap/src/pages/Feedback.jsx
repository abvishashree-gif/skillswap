import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, MessageSquareHeart, Star } from 'lucide-react';
import StudentAvatar from '../components/StudentAvatar';
import { useSkillSwap } from '../context/SkillSwapContext';
import { extractApiError } from '../services/api';

export default function Feedback() {
  const { currentStudent, sessions, feedbackList, submitFeedback } = useSkillSwap();
  const [searchParams] = useSearchParams();

  const completedSessions = useMemo(
    () => sessions.filter((s) => s.status === 'Completed'),
    [sessions]
  );

  // Derive selectable peers from completed sessions
  const completedPartners = useMemo(() => {
    const map = new Map();
    for (const ses of completedSessions) {
      if (!map.has(ses.studentId)) {
        map.set(ses.studentId, { id: ses.studentId, fullName: ses.studentName });
      }
    }
    return Array.from(map.values());
  }, [completedSessions]);

  const initialSessionId =
    searchParams.get('sessionId') || completedSessions[0]?.id || '';
  const initialStudentId =
    searchParams.get('studentId') ||
    completedSessions.find((s) => s.id === initialSessionId)?.studentId ||
    completedPartners[0]?.id ||
    '';

  const [studentId, setStudentId] = useState(initialStudentId);
  const [sessionId, setSessionId] = useState(initialSessionId);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!studentId && completedPartners.length > 0) {
      setStudentId(completedPartners[0].id);
    }
  }, [completedPartners, studentId]);

  useEffect(() => {
    const matching = completedSessions.filter((s) => s.studentId === studentId);
    if (matching.length > 0 && !matching.some((s) => s.id === sessionId)) {
      setSessionId(matching[0].id);
    }
  }, [studentId, completedSessions, sessionId]);

  const studentCompletedSessions = useMemo(() => {
    const filtered = completedSessions.filter((s) => s.studentId === studentId);
    return filtered.length > 0 ? filtered : completedSessions;
  }, [completedSessions, studentId]);

  const validate = () => {
    const next = {};
    if (!studentId) next.studentId = 'Please select a student.';
    if (!sessionId) next.sessionId = 'Please select a completed session.';
    if (rating < 1 || rating > 5) next.rating = 'Select a rating between 1 and 5 stars.';
    if (!comment.trim() || comment.trim().length < 5) {
      next.comment = 'Please write at least 5 characters of helpful feedback.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await submitFeedback({
        sessionId,
        rating,
        comment,
      });

      setComment('');
      setRating(5);
      setSuccessMsg('Thank you! Your session feedback has been saved to MongoDB.');
      setTimeout(() => setSuccessMsg(''), 3500);
    } catch (error) {
      setErrorMsg(extractApiError(error, 'Could not submit feedback.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Session Feedback</h1>
          <p className="page-subtitle">
            Rate completed peer learning sessions and recognize helpful classmates.
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="manage-skills-layout">
        {/* Feedback Form */}
        <section className="card">
          <h2 className="section-card-title" style={{ marginBottom: '18px' }}>
            <MessageSquareHeart size={19} color="#7C3AED" />
            Submit Feedback
          </h2>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="fb-student">
                Select Student
              </label>
              <select
                id="fb-student"
                className={`form-control ${errors.studentId ? 'has-error' : ''}`}
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
              >
                {completedPartners.length === 0 ? (
                  <option value="">Complete a session first</option>
                ) : (
                  completedPartners.map((stu) => (
                    <option key={stu.id} value={stu.id}>
                      {stu.fullName}
                    </option>
                  ))
                )}
              </select>
              {errors.studentId && (
                <span className="form-error">{errors.studentId}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="fb-session">
                Select Completed Session
              </label>
              <select
                id="fb-session"
                className={`form-control ${errors.sessionId ? 'has-error' : ''}`}
                value={sessionId}
                onChange={(e) => setSessionId(e.target.value)}
              >
                {studentCompletedSessions.length === 0 ? (
                  <option value="">No completed sessions available yet</option>
                ) : (
                  studentCompletedSessions.map((ses) => (
                    <option key={ses.id} value={ses.id}>
                      {ses.skillName} — {ses.studentName} ({ses.date})
                    </option>
                  ))
                )}
              </select>
              {errors.sessionId && (
                <span className="form-error">{errors.sessionId}</span>
              )}
            </div>

            <div className="form-group">
              <span className="form-label">Rating (1–5 Stars)</span>
              <div className="star-picker" role="radiogroup" aria-label="Star rating">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    className={`star-btn ${value <= rating ? 'filled' : ''}`}
                    onClick={() => setRating(value)}
                    aria-label={`${value} star${value > 1 ? 's' : ''}`}
                  >
                    <Star
                      size={26}
                      fill={value <= rating ? '#F59E0B' : 'none'}
                      color={value <= rating ? '#F59E0B' : '#CBD5E1'}
                    />
                  </button>
                ))}
                <span style={{ fontSize: '0.88rem', fontWeight: 600, color: '#475569' }}>
                  {rating} / 5
                </span>
              </div>
              {errors.rating && <span className="form-error">{errors.rating}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="fb-comments">
                Feedback Comments
              </label>
              <textarea
                id="fb-comments"
                className={`form-control ${errors.comment ? 'has-error' : ''}`}
                placeholder="Share what you learned and how helpful the session was..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              {errors.comment && <span className="form-error">{errors.comment}</span>}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={completedSessions.length === 0 || submitting}
            >
              {submitting ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </form>
        </section>

        {/* Submitted & Received Review Cards */}
        <div>
          <div className="section-card-header">
            <h2 className="section-card-title">Peer Reviews &amp; Ratings</h2>
            <span className="badge badge-purple">{feedbackList.length} Reviews</span>
          </div>

          {feedbackList.length === 0 ? (
            <div className="empty-state">
              <h4>No feedback submitted yet</h4>
              <p>Complete a learning session and share your first peer review.</p>
            </div>
          ) : (
            <div className="cards-grid-2">
              {feedbackList.map((fb) => {
                const isGivenByMe = fb.reviewerStudentId === currentStudent?.id;
                return (
                  <article className="card card-hover" key={fb.id}>
                    <div className="request-card-top" style={{ marginBottom: '12px' }}>
                      <div className="skill-card-student">
                        <StudentAvatar
                          name={isGivenByMe ? fb.studentName : fb.reviewerName}
                          bg={isGivenByMe ? '#2563EB' : '#7C3AED'}
                          size={42}
                        />
                        <div>
                          <div className="skill-card-student-name">
                            {isGivenByMe
                              ? `To ${fb.studentName}`
                              : `From ${fb.reviewerName}`}
                          </div>
                          <div className="skill-card-dept">
                            {fb.skillName} &bull;{' '}
                            {isGivenByMe ? 'Feedback Given' : 'Feedback Received'}
                          </div>
                        </div>
                      </div>
                      <div
                        className="stars-readonly"
                        aria-label={`${fb.rating} out of 5 stars`}
                      >
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={16}
                            fill={star <= fb.rating ? '#F59E0B' : 'none'}
                            color={star <= fb.rating ? '#F59E0B' : '#CBD5E1'}
                          />
                        ))}
                      </div>
                    </div>

                    <p className="skill-card-desc" style={{ marginBottom: '12px' }}>
                      "{fb.comment}"
                    </p>

                    <div style={{ fontSize: '0.8rem', color: '#64748B' }}>
                      Reviewed on {fb.createdAt}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
